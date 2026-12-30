package main

import (
	"github.com/gorilla/websocket"
	"github.com/notnil/chess"
	"net"
	"net/http"
	"net/http/httptest"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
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
	if _, ok := h.from(0); ok {
		t.Fatal("accepted an expired version")
	}
	if _, ok := h.from(26); ok {
		t.Fatal("accepted a future version")
	}
	if _, ok := (history{}).from(1); ok {
		t.Fatal("accepted a non-zero version without history")
	}
}

func TestFullReplayWhenHistoryIsUnavailable(t *testing.T) {
	g := chess.NewGame()
	if err := g.MoveStr("e4"); err != nil {
		t.Fatal(err)
	}
	r := &room{host: "host-secret", game: g}
	s := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, req *http.Request) {
		r.socket(w, req, true)
	}))
	defer s.Close()
	url := "ws" + s.URL[len("http"):] + "/play"
	c, _, err := websocket.DefaultDialer.Dial(url, nil)
	if err != nil {
		t.Fatal(err)
	}
	defer c.Close()
	if err := c.WriteJSON(request{Key: r.host, Version: 0}); err != nil {
		t.Fatal(err)
	}
	var state struct {
		Base  int      `json:"base"`
		Full  bool     `json:"full"`
		Moves []string `json:"moves"`
	}
	if err := c.ReadJSON(&state); err != nil {
		t.Fatal(err)
	}
	if !state.Full || state.Base != 0 || len(state.Moves) != 1 || state.Moves[0] != "e2e4" {
		t.Fatalf("invalid full replay: %+v", state)
	}
	if err := c.WriteJSON(request{Replay: true, Version: 1}); err != nil {
		t.Fatal(err)
	}
	if err := c.ReadJSON(&state); err != nil {
		t.Fatal(err)
	}
	if !state.Full || state.Base != 0 || len(state.Moves) != 1 {
		t.Fatalf("explicit replay was not full: %+v", state)
	}
}

func TestReconnectAtCurrentVersionGetsEmptyDelta(t *testing.T) {
	g := chess.NewGame()
	if err := g.MoveStr("e4"); err != nil {
		t.Fatal(err)
	}
	r := &room{host: "host-secret", game: g, log: history{{V: 1, Move: "e2e4"}}}
	s := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, req *http.Request) {
		r.socket(w, req, true)
	}))
	defer s.Close()
	url := "ws" + s.URL[len("http"):] + "/play"
	c, _, err := websocket.DefaultDialer.Dial(url, nil)
	if err != nil {
		t.Fatal(err)
	}
	defer c.Close()
	if err := c.WriteJSON(request{Key: r.host, Version: 1}); err != nil {
		t.Fatal(err)
	}
	var state struct {
		Base  int      `json:"base"`
		Full  bool     `json:"full"`
		Moves []string `json:"moves"`
	}
	if err := c.ReadJSON(&state); err != nil {
		t.Fatal(err)
	}
	if state.Full || state.Base != 1 || len(state.Moves) != 0 {
		t.Fatalf("invalid current-version reconnect: %+v", state)
	}
}

func TestResignAfterOpponentDisconnect(t *testing.T) {
	r := room{game: chess.NewGame(), players: [2]*websocket.Conn{{}, nil}}
	if err := r.apply(0, request{Version: 0, Resign: true}); err != nil {
		t.Fatal(err)
	}
	if r.result != "Black wins · Resignation" {
		t.Fatal(r.result)
	}
}

func TestSaveMigrationPreservesExistingConfigSave(t *testing.T) {
	cache := t.TempDir()
	config := t.TempDir()
	if err := os.WriteFile(filepath.Join(cache, "games.json"), []byte(`{"old":true}`), 0600); err != nil {
		t.Fatal(err)
	}
	if err := migrateSaves(cache, config); err != nil {
		t.Fatal(err)
	}
	got, err := os.ReadFile(filepath.Join(config, "games.json"))
	if err != nil || string(got) != `{"old":true}` {
		t.Fatalf("failed to migrate save: %q, %v", got, err)
	}
	if err := os.WriteFile(filepath.Join(config, "games.json"), []byte(`{"new":true}`), 0600); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(cache, "games.json"), []byte(`{"older":true}`), 0600); err != nil {
		t.Fatal(err)
	}
	if err := migrateSaves(cache, config); err != nil {
		t.Fatal(err)
	}
	got, err = os.ReadFile(filepath.Join(config, "games.json"))
	if err != nil || string(got) != `{"new":true}` {
		t.Fatalf("overwrote existing save: %q, %v", got, err)
	}
	got, err = os.ReadFile(filepath.Join(cache, "games.json"))
	if err != nil || string(got) != `{"older":true}` {
		t.Fatalf("removed previous save: %q, %v", got, err)
	}
}

func TestStartReturnsShutdown(t *testing.T) {
	link, stop, err := start(t.TempDir())
	if err != nil {
		t.Fatal(err)
	}
	parsed, err := url.Parse(link)
	if err != nil {
		t.Fatal(err)
	}
	stop()
	conn, err := net.DialTimeout("tcp", parsed.Host, 100*time.Millisecond)
	if err == nil {
		conn.Close()
		t.Fatal("server listener remained open")
	}
}

func TestCloseRoomClosesHTTPListener(t *testing.T) {
	listener, err := net.Listen("tcp4", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	rm := &room{listener: listener}
	rm.httpServer = server(http.HandlerFunc(func(http.ResponseWriter, *http.Request) {}))
	launchHTTP(rm.httpServer, listener)
	d := desk{room: rm}
	d.closeRoom()
	conn, err := net.DialTimeout("tcp", listener.Addr().String(), 100*time.Millisecond)
	if err == nil {
		conn.Close()
		t.Fatal("LAN HTTP listener remained open")
	}
}

func TestSameToken(t *testing.T) {
	if !sameToken("same", "same") || sameToken("", "") || sameToken("different", "same") {
		t.Fatal("unexpected token comparison")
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

func TestDeskSaveValidation(t *testing.T) {
	d := desk{dir: t.TempDir(), key: "local"}
	h := d.handler("127.0.0.1:4000", nil)
	for _, body := range []string{`null`, `[]`, `{invalid}`} {
		r := httptest.NewRequest(http.MethodPost, "http://127.0.0.1:4000/api?action=save", strings.NewReader(body))
		r.Header.Set("X-Desk", "local")
		w := httptest.NewRecorder()
		h.ServeHTTP(w, r)
		if w.Code != http.StatusBadRequest {
			t.Fatalf("accepted malformed save %q: %d", body, w.Code)
		}
	}
	r := httptest.NewRequest(http.MethodPost, "http://127.0.0.1:4000/api?action=save", strings.NewReader(`{"prefs":{}}`))
	r.Header.Set("X-Desk", "local")
	w := httptest.NewRecorder()
	h.ServeHTTP(w, r)
	if w.Code != http.StatusOK {
		t.Fatalf("valid save rejected: %d", w.Code)
	}
	if _, err := os.Stat(filepath.Join(d.dir, "games.json")); err != nil {
		t.Fatal(err)
	}
}

func TestMatchControls(t *testing.T) {
	for _, invalid := range []string{"3+999", "0+0", "1+-1", "1800+0"} {
		if _, _, ok := control(invalid); ok {
			t.Fatal(invalid)
		}
	}
	base, inc, ok := control("7+4")
	if !ok {
		t.Fatal("valid custom control")
	}
	r := room{game: chess.NewGame(), players: [2]*websocket.Conn{{}, {}}, base: base, inc: inc, left: [2]int64{base, base}}
	if r.apply(0, request{Move: "e2e4"}) != nil || r.left[0] != 424000 || r.started.IsZero() {
		t.Fatal("clock")
	}
	if r.apply(1, request{Version: 1, Action: "draw"}) != nil || r.apply(1, request{Version: 1, Action: "accept"}) == nil {
		t.Fatal("self acceptance")
	}
	if r.apply(0, request{Version: 1, Action: "accept"}) != nil || r.result != "Draw · Agreement" {
		t.Fatal("agreement")
	}
	for i := 0; i < 2; i++ {
		if r.apply(i, request{Version: 1, Action: "rematch"}) != nil {
			t.Fatal("rematch")
		}
	}
	if r.round != 1 || len(r.game.Moves()) != 0 || r.apply(0, request{Move: "e2e4"}) == nil {
		t.Fatal("round reset")
	}
	r.started = time.Now().Add(-time.Hour)
	if !r.expired() || r.result != "Black wins · Time expired" {
		t.Fatal("timeout")
	}
}

func TestImportPreviousGames(t *testing.T) {
	for _, source := range []string{"current", "previous", "early", "local"} {
		t.Run(source, func(t *testing.T) {
			roaming, local := t.TempDir(), t.TempDir()
			dirs := []string{
				filepath.Join(roaming, appName),
				filepath.Join(roaming, previousName),
				filepath.Join(roaming, legacyName),
				filepath.Join(local, legacyName),
			}
			found := false
			for i, label := range []string{"current", "previous", "early", "local"} {
				found = found || label == source
				if !found {
					continue
				}
				if err := os.MkdirAll(dirs[i], 0700); err != nil {
					t.Fatal(err)
				}
				if err := os.WriteFile(filepath.Join(dirs[i], "games.json"), []byte(label), 0600); err != nil {
					t.Fatal(err)
				}
			}
			if err := importPreviousGames(roaming, local); err != nil {
				t.Fatal(err)
			}
			got, err := os.ReadFile(filepath.Join(dirs[0], "games.json"))
			if err != nil || string(got) != source {
				t.Fatalf("want %s, got %s (%v)", source, got, err)
			}
		})
	}
}
