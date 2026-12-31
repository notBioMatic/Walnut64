package main

import (
	"context"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestChessPicture(t *testing.T) {
	const imageURL = "https://images.chesscomfiles.com/uploads/v1/user/123.a.200x200.png"
	const png = "\x89PNG\r\n\x1a\n"
	var calls int
	d := desk{key: "local"}
	d.lookup.client = &http.Client{Transport: lookupTransport(func(r *http.Request) (*http.Response, error) {
		calls++
		if r.Header.Get("X-Desk") != "" {
			t.Fatal("sent desktop token")
		}
		switch r.URL.String() {
		case "https://api.chess.com/pub/player/example":
			return response(200, `{"avatar":"`+imageURL+`"}`), nil
		case imageURL:
			return response(200, png), nil
		default:
			t.Fatalf("unexpected destination %s", r.URL)
			return nil, nil
		}
	})}
	for _, test := range []struct {
		key    string
		room   *room
		status int
	}{{"", nil, 403}, {"local", &room{}, 403}, {"local", nil, 200}} {
		r := httptest.NewRequest("POST", "http://127.0.0.1:8000/api?action=portrait", strings.NewReader(`{"site":"chess","username":"Example"}`))
		r.RemoteAddr = "192.168.0.1:12345"
		r.Header.Set("X-Desk", test.key)
		w := httptest.NewRecorder()
		d.handler(r.Host, test.room).ServeHTTP(w, r)
		if w.Code != test.status {
			t.Fatal(w.Code)
		}
		if w.Code == 200 && (w.Body.String() != png || w.Header().Get("Content-Type") != "image/png") {
			t.Fatal(w.Body)
		}
	}
	if calls != 2 {
		t.Fatal(calls)
	}
}

func TestPortraitBoundaries(t *testing.T) {
	ctx := context.Background()
	s := gameLookup{}
	for _, v := range []string{"", "../secret", "something/other", "https://other.org", "a.b?c"} {
		if u := s.pictureURL(ctx, "lichess", "player", v); u != "" {
			t.Fatal(u)
		}
	}
	if u := s.pictureURL(ctx, "lichess", "player", "food-drink.waffle"); u != "https://lichess.org/assets/flair/img/food-drink.waffle.webp" {
		t.Fatal(u)
	}
	if s.pictureURL(ctx, "chess", "../bad", "") != "" {
		t.Fatal("invalid username")
	}
	for _, avatar := range []string{"https://example.org/pic.png", "https://images.chesscomfiles.com@other.org/uploads/v1/user/a.png", "https://images.chesscomfiles.com/uploads/v1/user/../x", "http://images.chesscomfiles.com/uploads/v1/user/user.png"} {
		s.client = &http.Client{Transport: lookupTransport(func(r *http.Request) (*http.Response, error) { return response(200, `{"avatar":"`+avatar+`"}`), nil })}
		if u := s.pictureURL(ctx, "chess", "player", ""); u != "" {
			t.Fatal(u)
		}
	}
	for _, v := range []string{"<svg></svg>", "GIF89a" + strings.Repeat("a", 512<<10)} {
		s.client = &http.Client{Transport: lookupTransport(func(r *http.Request) (*http.Response, error) { return response(200, v), nil })}
		if s.downloadPortrait(ctx, "lichess", "player", "food-drink.waffle") != nil {
			t.Fatal("bad response")
		}
	}
	s.client = &http.Client{Transport: lookupTransport(func(r *http.Request) (*http.Response, error) {
		if r.URL.Host != "lichess.org" {
			t.Fatal("followed redirect")
		}
		return &http.Response{StatusCode: 302, Body: io.NopCloser(strings.NewReader("")), Header: http.Header{"Location": []string{"https://example.org/img.png"}}}, nil
	})}
	if s.downloadPortrait(ctx, "lichess", "player", "food-drink.waffle") != nil {
		t.Fatal("redirect accepted")
	}
}

func TestFlairInGameExport(t *testing.T) {
	s := gameLookup{client: &http.Client{Transport: lookupTransport(func(r *http.Request) (*http.Response, error) {
		return response(200, `{"id":"12345678","variant":"standard","createdAt":1000,"pgn":"[Result \"1-0\"]","players":{"white":{"user":{"flair":"food-drink.waffle"}},"black":{"user":{"flair":"people.santa-claus-light-skin-tone"}}}}`), nil
	})}}
	games, err := s.find(context.Background(), "lichess", "player", "")
	if err != nil || len(games) != 1 || games[0].WhiteFlair != "food-drink.waffle" || games[0].BlackFlair != "people.santa-claus-light-skin-tone" {
		t.Fatal(games, err)
	}
}
