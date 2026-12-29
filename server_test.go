package main

import (
	"github.com/gorilla/websocket"
	"github.com/notnil/chess"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestRoom(t *testing.T) {
	r := room{game: chess.NewGame(), players: [2]*websocket.Conn{{}, {}}}
	for _, q := range []request{{Move: "a1a8"}, {Move: "e2e4", Version: 1}, {Move: "e7e5"}} {
		if r.apply(0, q) == nil {
			t.Fatal("Accepted invalid request", q)
		}
	}
	if r.apply(1, request{Move: "e2e4"}) == nil {
		t.Fatal("Black played White's turn")
	}
	for i, m := range []string{"f2f3", "e7e5", "g2g4", "d8h4"} {
		if err := r.apply(i%2, request{Move: m, Version: i}); err != nil {
			t.Fatal(err)
		}
	}
	if r.result != "Black wins · Checkmate" {
		t.Fatal(r.result)
	}
	if r.apply(0, request{Version: 4, Resign: true}) == nil {
		t.Fatal("allowed result change")
	}
}
func TestCastling(t *testing.T) {
	r := room{game: chess.NewGame(), players: [2]*websocket.Conn{{}, {}}}
	for i, m := range []string{"e2e4", "e7e5", "g1f3", "b8c6", "f1b5", "a7a6", "b5a4", "g8f6", "e1g1"} {
		if err := r.apply(i%2, request{Move: m, Version: i}); err != nil {
			t.Fatal(err)
		}
	}
}
func TestReplay(t *testing.T) {
	var h history
	for i := 1; i <= 25; i++ {
		h.add(event{i, "e2e4"})
	}
	if _, ok := h.from(1); ok {
		t.Fatal("needed full sync")
	}
	if v, ok := h.from(5); !ok || len(v) != 20 {
		t.Fatal("bad replay")
	}
	if v, ok := h.from(25); !ok || len(v) != 0 {
		t.Fatal("bad latest")
	}
}
func TestDeskBoundary(t *testing.T) {
	d := desk{dir: t.TempDir(), key: "local"}
	h := d.handler("127.0.0.1:4000", nil)
	for _, c := range []struct {
		key, origin string
		code        int
	}{{"", "", 403}, {"local", "http://example.org", 403}, {"local", "http://127.0.0.1:4000", 200}} {
		r := httptest.NewRequest(http.MethodPost, "http://127.0.0.1:4000/api?action=load", nil)
		r.Header.Set("X-Desk", c.key)
		r.Header.Set("Origin", c.origin)
		w := httptest.NewRecorder()
		h.ServeHTTP(w, r)
		if w.Code != c.code {
			t.Fatal("unexpected code", w.Code)
		}
	}
}
