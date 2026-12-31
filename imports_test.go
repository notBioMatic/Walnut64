package main

import (
	"context"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

type lookupTransport func(*http.Request) (*http.Response, error)

func (f lookupTransport) RoundTrip(r *http.Request) (*http.Response, error) { return f(r) }
func response(code int, body string) *http.Response {
	return &http.Response{StatusCode: code, Body: io.NopCloser(strings.NewReader(body))}
}
func TestChessArchives(t *testing.T) {
	const base = "https://api.chess.com/pub/player/test-player/games"
	var requests int
	s := gameLookup{client: &http.Client{Transport: lookupTransport(func(r *http.Request) (*http.Response, error) {
		requests++
		if r.Header.Get("X-Desk") != "" || !strings.Contains(r.UserAgent(), "Walnut64") {
			t.Fatal("request headers")
		}
		switch r.URL.String() {
		case base + "/archives":
			return response(200, `{"archives":["https://example.org/2026/02","bad","/2025/12"]}`), nil
		case base + "/2026/02":
			var rows []string
			for i := 1; i <= 27; i++ {
				rows = append(rows, fmt.Sprintf(`{"url":"https://www.chess.com/game/live/%d","rules":"chess","end_time":%d,"pgn":"[Result \"1-0\"]\n\n1. e4 1-0"}`, i, i))
			}
			rows = append(rows, `{"rules":"chess960","url":"https://www.chess.com/game/live/80","end_time":80,"pgn":"[Result \"1-0\"]"}`)
			return response(200, `{"games":[`+strings.Join(rows, ",")+`]}`), nil
		default:
			t.Fatalf("unexpected destination %v", r.URL)
			return nil, nil
		}
	})}}
	for _, month := range []string{"", "2026-02"} {
		games, err := s.find(context.Background(), "chess", "Test-Player", month)
		if err != nil || len(games) != 25 || games[0].Date != 27000 || games[24].ID != "cc-live-3" {
			t.Fatalf("invalid results %d %v", len(games), err)
		}
	}
	if requests != 3 {
		t.Fatal(requests)
	}
}

func TestLichessExport(t *testing.T) {
	s := gameLookup{client: &http.Client{Transport: lookupTransport(func(r *http.Request) (*http.Response, error) {
		q := r.URL.Query()
		if r.URL.Host != "lichess.org" || r.URL.Path != "/api/games/user/player" || q.Get("pgnInJson") != "true" || q.Get("since") != "1706745600000" || q.Get("until") != "1709251199999" || r.Header.Get("Accept") != "application/x-ndjson" {
			t.Fatal(r.URL)
		}
		return response(200, `{"id":"12345678","variant":"standard","createdAt":1000,"pgn":"[Result \"*\"]"}
{"id":"23456789","variant":"atomic","createdAt":2000,"pgn":"[Result \"1-0\"]"}
{"id":"34567890","variant":"standard","createdAt":3000,"pgn":"[Result \"1-0\"]\n[SetUp \"1\"]"}
{"id":"456789ab","variant":"standard","createdAt":4000,"pgn":"[Result \"1/2-1/2\"]\n\n1. d4 1/2-1/2"}`), nil
	})}}
	games, err := s.find(context.Background(), "lichess", "player", "2024-02")
	if err != nil || len(games) != 1 || games[0].ID != "li-456789ab" {
		t.Fatal(games, err)
	}
}

func TestLookupBoundary(t *testing.T) {
	var calls int
	d := desk{key: "secret"}
	d.lookup.client = &http.Client{Transport: lookupTransport(func(r *http.Request) (*http.Response, error) {
		calls++
		return response(429, ""), nil
	})}
	for _, q := range [][3]string{{"lichess", "../../bad", ""}, {"other", "player", ""}, {"chess", "player", "2026-13"}} {
		if _, err := d.lookup.find(context.Background(), q[0], q[1], q[2]); err == nil {
			t.Fatal(q)
		}
	}
	for _, tc := range []struct {
		lan    *room
		key    string
		status int
	}{{nil, "", 403}, {&room{}, "secret", 403}, {nil, "secret", 200}, {nil, "secret", 200}} {
		r := httptest.NewRequest("POST", "http://127.0.0.1:8000/api?action=publicGames", strings.NewReader(`{"site":"lichess","username":"player"}`))
		r.Header.Set("X-Desk", tc.key)
		r.RemoteAddr = "192.168.1.4:1234"
		w := httptest.NewRecorder()
		d.handler(r.Host, tc.lan).ServeHTTP(w, r)
		if w.Code != tc.status || (tc.status == 200 && !strings.Contains(w.Body.String(), "limited")) {
			t.Fatal(w.Code, w.Body)
		}
	}
	if calls != 1 {
		t.Fatal(calls)
	}
}
