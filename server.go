package main

import (
	"context"
	"crypto/rand"
	"crypto/subtle"
	"embed"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"github.com/gorilla/websocket"
	"github.com/notnil/chess"
	"io"
	"io/fs"
	"mime"
	"net"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"time"
)

//go:embed app source.zip
var assets embed.FS

func token() string {
	var b [18]byte
	if _, err := rand.Read(b[:]); err != nil {
		panic(err)
	}
	return base64.RawURLEncoding.EncodeToString(b[:])
}

type desk struct {
	lookup     gameLookup
	mu         sync.Mutex
	key, dir   string
	room       *room
	httpServer *http.Server
}

var loopbackTest bool

func addresses() []string {
	if loopbackTest {
		return []string{"127.0.0.1"}
	}
	ips := []string{}
	list, _ := net.InterfaceAddrs()
	for _, a := range list {
		if n, ok := a.(*net.IPNet); ok && n.IP.To4() != nil && n.IP.IsPrivate() {
			ips = append(ips, n.IP.String())
		}
	}
	return ips
}
func server(h http.Handler) *http.Server {
	return &http.Server{Handler: h, ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 12 * time.Second, WriteTimeout: 30 * time.Second, IdleTimeout: 35 * time.Second, MaxHeaderBytes: 16384}
}
func start(dir string) (string, func(), error) {
	mime.AddExtensionType(".wasm", "application/wasm")
	mime.AddExtensionType(".js", "text/javascript; charset=utf-8")
	mime.AddExtensionType(".svg", "image/svg+xml")
	mime.AddExtensionType(".ogg", "audio/ogg")
	mime.AddExtensionType(".css", "text/css; charset=utf-8")
	if err := os.MkdirAll(dir, 0700); err != nil {
		return "", nil, err
	}
	l, e := net.Listen("tcp4", "127.0.0.1:0")
	if e != nil {
		return "", nil, e
	}
	d := &desk{key: token(), dir: dir}
	d.httpServer = server(d.handler(l.Addr().String(), nil))
	launchHTTP(d.httpServer, l)
	return "http://" + l.Addr().String() + "/#desktop=" + d.key, d.close, nil
}

type startupListener struct {
	net.Listener
	ready chan struct{}
	once  sync.Once
}

func (l *startupListener) Accept() (net.Conn, error) {
	l.once.Do(func() { close(l.ready) })
	return l.Listener.Accept()
}

func launchHTTP(s *http.Server, l net.Listener) {
	ready := make(chan struct{})
	go serveHTTP(s, &startupListener{Listener: l, ready: ready})
	<-ready
}

func serveHTTP(s *http.Server, l net.Listener) {
	if err := s.Serve(l); err != nil && !errors.Is(err, http.ErrServerClosed) {
		fmt.Printf("HTTP server stopped: %v\n", err)
	}
}
func (d *desk) handler(addr string, lan *room) http.Handler {
	root, _ := fs.Sub(assets, "app")
	files := http.FileServer(http.FS(root))
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Host != addr || (r.Header.Get("Origin") != "" && r.Header.Get("Origin") != "http://"+addr) {
			http.Error(w, "Forbidden", 403)
			return
		}
		if lan != nil {
			ip, _, _ := net.SplitHostPort(r.RemoteAddr)
			if !net.ParseIP(ip).IsPrivate() && !(loopbackTest && net.ParseIP(ip).IsLoopback()) {
				http.Error(w, "Private LAN only", 403)
				return
			}
		}
		w.Header().Set("X-Frame-Options", "DENY")
		w.Header().Set("Referrer-Policy", "no-referrer")
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("Content-Security-Policy", "default-src 'self'; img-src 'self' data:; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; connect-src 'self' ws://"+addr+"; object-src 'none'; base-uri 'none'; frame-ancestors 'none'")
		switch r.URL.Path {
		case "/play":
			rm := lan
			if rm == nil {
				d.mu.Lock()
				rm = d.room
				d.mu.Unlock()
			}
			if rm == nil {
				http.NotFound(w, r)
				return
			}
			rm.socket(w, r, lan == nil)
		case "/api":
			if lan != nil || r.Method != "POST" || !sameToken(r.Header.Get("X-Desk"), d.key) {
				http.Error(w, "Forbidden", 403)
				return
			}
			if r.URL.Query().Get("action") == "portrait" {
				d.lookup.portrait(w, r)
				return
			}
			if r.URL.Query().Get("action") == "publicGames" {
				d.lookup.serve(w, r)
				return
			}
			d.mu.Lock()
			defer d.mu.Unlock()
			w.Header().Set("Content-Type", "application/json")
			path := filepath.Join(d.dir, "games.json")
			switch r.URL.Query().Get("action") {
			case "load":
				b, e := os.ReadFile(path)
				if e == nil && json.Valid(b) {
					w.Write(b)
				} else {
					io.WriteString(w, "{}")
				}
			case "save":
				b, e := io.ReadAll(http.MaxBytesReader(w, r.Body, 4<<20))
				var data map[string]json.RawMessage
				if e != nil || !json.Valid(b) || json.Unmarshal(b, &data) != nil || data == nil {
					http.Error(w, "Could not save", 400)
					return
				}
				tmp, e := os.CreateTemp(d.dir, ".games-*.tmp")
				if e != nil {
					http.Error(w, "Could not save", 500)
					return
				}
				tmpName := tmp.Name()
				defer os.Remove(tmpName)
				if e = tmp.Chmod(0600); e == nil {
					_, e = tmp.Write(b)
				}
				if e == nil {
					e = tmp.Sync()
				}
				if closeErr := tmp.Close(); e == nil {
					e = closeErr
				}
				if e == nil {
					e = os.Rename(tmpName, path)
				}
				if e != nil {
					http.Error(w, "Could not save", 500)
					return
				}
				io.WriteString(w, "{}")
			case "addresses":
				json.NewEncoder(w).Encode(addresses())
			case "host":
				ip := r.URL.Query().Get("ip")
				ok := false
				for _, x := range addresses() {
					if x == ip {
						ok = true
					}
				}
				if !ok {
					http.Error(w, "Select a private network", 400)
					return
				}
				pace := r.URL.Query().Get("pace")
				if pace == "" {
					pace = "0"
				}
				base, inc, valid := control(pace)
				if !valid {
					http.Error(w, "Invalid time control", 400)
					return
				}
				l, e := net.Listen("tcp4", ip+":0")
				if e != nil {
					http.Error(w, "Cannot start room", 400)
					return
				}
				d.closeRoom()
				rm := &room{pace: pace, base: base, inc: inc, left: [2]int64{base, base}, host: d.key, invite: token(), game: chess.NewGame(), listener: l, black: r.URL.Query().Get("side") == "b"}
				d.room = rm
				rm.httpServer = server(d.handler(l.Addr().String(), rm))
				launchHTTP(rm.httpServer, l)
				json.NewEncoder(w).Encode(map[string]string{"url": "http://" + l.Addr().String() + "/#join=" + rm.invite})
			case "close":
				d.closeRoom()
				io.WriteString(w, "{}")
			default:
				http.NotFound(w, r)
			}
		case "/source.zip":
			w.Header().Set("Content-Disposition", "attachment; filename=Walnut64-2.8.1-source.zip")
			http.FileServer(http.FS(assets)).ServeHTTP(w, r)
		default:
			if r.Method != "GET" && r.Method != "HEAD" {
				http.Error(w, "Method", 405)
				return
			}
			files.ServeHTTP(w, r)
		}
	})
}
func (d *desk) closeRoom() {
	if d.room == nil {
		return
	}
	rm := d.room
	d.room = nil
	rm.Lock()
	defer rm.Unlock()
	rm.closed = true
	if rm.timer != nil {
		rm.timer.Stop()
	}
	if rm.httpServer != nil {
		rm.httpServer.Close()
	} else {
		rm.listener.Close()
	}
	for _, c := range rm.players {
		if c != nil {
			c.WriteControl(websocket.CloseMessage, websocket.FormatCloseMessage(4001, "Room closed"), time.Now().Add(time.Second))
			c.Close()
		}
	}
}
func (d *desk) close() {
	d.mu.Lock()
	d.closeRoom()
	srv := d.httpServer
	d.mu.Unlock()
	if srv != nil {
		ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
		defer cancel()
		srv.Shutdown(ctx)
	}
}
func sameToken(a, b string) bool {
	return len(a) > 0 && len(b) > 0 && subtle.ConstantTimeCompare([]byte(a), []byte(b)) == 1
}

// Versioned move replay adapted for a single room from lichess-org/lila-ws,
// src/main/scala/History.scala (AGPL-3.0). A gap requests the full position history.
type event struct {
	V    int
	Move string
}
type history []event

func (h *history) add(e event) {
	*h = append(*h, e)
	if len(*h) > 20 {
		*h = (*h)[1:]
	}
}
func (h history) from(since int) ([]string, bool) {
	if since < 0 {
		return nil, false
	}
	if len(h) == 0 {
		return []string{}, since == 0
	}
	if since < h[0].V-1 || since > h[len(h)-1].V {
		return nil, false
	}
	moves := []string{}
	for _, e := range h {
		if e.V > since {
			moves = append(moves, e.Move)
		}
	}
	if len(h) > 0 && len(moves) != h[len(h)-1].V-since {
		return nil, false
	}
	return moves, true
}

type room struct {
	sync.Mutex
	host, invite, guest string
	listener            net.Listener
	httpServer          *http.Server
	black, closed       bool
	players             [2]*websocket.Conn
	game                *chess.Game
	log                 history
	result              string
	pace                string
	base, inc           int64
	left                [2]int64
	started             time.Time
	timer               *time.Timer
	round, offer, again int
}
type request struct {
	Key, Seat, Move string
	Version         int
	Resign          bool
	Replay          bool
	Action          string
	Round           int
}

func control(s string) (int64, int64, bool) {
	if s == "0" {
		return 0, 0, true
	}
	a, b, ok := strings.Cut(s, "+")
	base, e := strconv.Atoi(a)
	inc, f := strconv.Atoi(b)
	if !ok || e != nil || f != nil || base < 1 || base > 180 || inc < 0 || inc > 120 || s != fmt.Sprintf("%d+%d", base, inc) {
		return 0, 0, false
	}
	return int64(base) * 60000, int64(inc) * 1000, true
}
func (r *room) remaining() [2]int64 {
	v := r.left
	if !r.started.IsZero() {
		t := len(r.game.Moves()) % 2
		v[t] = max(0, v[t]-time.Since(r.started).Milliseconds())
	}
	return v
}
func (r *room) expired() bool {
	if r.result != "" || r.started.IsZero() {
		return false
	}
	v := r.remaining()
	i := len(r.game.Moves()) % 2
	if v[i] > 0 {
		return false
	}
	r.left = v
	r.started = time.Time{}
	r.result = []string{"Black", "White"}[i] + " wins · Time expired"
	winner := []chess.Color{chess.Black, chess.White}[i]
	count := 0
	for _, p := range r.game.Position().Board().SquareMap() {
		if p.Color() == winner {
			count++
		}
	}
	if count <= 1 {
		r.result = "Draw · Time expired against a lone king"
	}
	return true
}
func (r *room) schedule() {
	if r.timer != nil {
		r.timer.Stop()
	}
	if r.base == 0 || r.result != "" {
		r.started = time.Time{}
		return
	}
	r.started = time.Now()
	start := r.started
	r.timer = time.AfterFunc(time.Duration(r.left[len(r.game.Moves())%2])*time.Millisecond, func() {
		r.Lock()
		defer r.Unlock()
		if !r.closed && r.started == start && r.expired() {
			r.send(0, -1)
			r.send(1, -1)
		}
	})
}
func (r *room) send(i, v int) {
	c := r.players[i]
	if c == nil {
		return
	}
	n := len(r.game.Moves())
	full := v == 0
	delta, ok := r.log.from(v)
	if len(r.log) == 0 && n > 0 {
		ok = false
	}
	if v < 0 || v > n || !ok {
		v = 0
		full = true
		delta = []string{}
		for _, m := range r.game.Moves() {
			delta = append(delta, m.String())
		}
	}
	c.SetWriteDeadline(time.Now().Add(2 * time.Second))
	if c.WriteJSON(map[string]any{"round": r.round, "offer": r.offer, "again": r.again, "pace": r.pace, "clock": r.remaining(), "base": v, "full": full, "moves": delta, "ready": r.players[1-i] != nil, "result": r.result, "side": []string{"w", "b"}[i]}) != nil {
		c.Close()
	}
}
func (r *room) apply(i int, q request) error {
	n := len(r.game.Moves())
	if q.Round != r.round || q.Version != n {
		return errors.New("stale")
	}
	if r.result != "" && q.Action == "rematch" && r.players[1-i] != nil {
		if r.again == 2-i {
			r.round++
			r.again = 0
			r.offer = 0
			r.result = ""
			r.left = [2]int64{r.base, r.base}
			r.game = chess.NewGame()
			r.log = nil
			r.started = time.Time{}
		} else {
			r.again = i + 1
		}
		return nil
	}
	if r.result != "" {
		return errors.New("inactive")
	}
	if r.expired() {
		return nil
	}
	if q.Resign || q.Action == "accept" && r.offer == 2-i {
		r.left = r.remaining()
		r.started = time.Time{}
		if r.timer != nil {
			r.timer.Stop()
		}
		r.offer = 0
		if !q.Resign {
			r.result = "Draw · Agreement"
			return nil
		}
		r.result = []string{"Black", "White"}[i] + " wins · Resignation"
		return nil
	}
	if r.players[1-i] == nil {
		return errors.New("opponent disconnected")
	}
	if q.Action == "draw" && r.offer == 0 {
		r.offer = i + 1
		return nil
	}
	if q.Action == "decline" && r.offer == 2-i {
		r.offer = 0
		return nil
	}
	if i != n%2 {
		return errors.New("out of turn")
	}
	for _, m := range r.game.ValidMoves() {
		if m.String() != q.Move {
			continue
		}
		v := r.remaining()
		if e := r.game.Move(m); e != nil {
			return e
		}
		if r.offer == 2-i {
			r.offer = 0
		}
		r.left = v
		r.left[i] += r.inc
		r.log.add(event{n + 1, m.String()})
		for _, method := range r.game.EligibleDraws() {
			if method == chess.ThreefoldRepetition || method == chess.FiftyMoveRule {
				r.game.Draw(method)
				break
			}
		}
		switch r.game.Outcome() {
		case chess.WhiteWon:
			r.result = "White wins · Checkmate"
		case chess.BlackWon:
			r.result = "Black wins · Checkmate"
		case chess.Draw:
			r.result = "Draw · " + r.game.Method().String()
		}
		r.schedule()
		return nil
	}
	return errors.New("illegal move")
}
func (r *room) socket(w http.ResponseWriter, req *http.Request, host bool) {
	up := websocket.Upgrader{HandshakeTimeout: 4 * time.Second}
	c, e := up.Upgrade(w, req, nil)
	if e != nil {
		return
	}
	defer c.Close()
	c.SetReadLimit(1024)
	c.SetReadDeadline(time.Now().Add(5 * time.Second))
	var auth request
	if c.ReadJSON(&auth) != nil {
		return
	}
	r.Lock()
	i := 0
	if host == r.black {
		i = 1
	}
	if r.closed || (host && !sameToken(auth.Key, r.host)) || (!host && (!sameToken(auth.Key, r.invite) || len(auth.Seat) < 16 || (r.guest != "" && !sameToken(auth.Seat, r.guest)))) {
		r.Unlock()
		c.WriteControl(websocket.CloseMessage, websocket.FormatCloseMessage(4003, "Seat unavailable"), time.Now().Add(time.Second))
		return
	}
	if !host {
		r.guest = auth.Seat
	}
	if old := r.players[i]; old != nil {
		old.Close()
	}
	r.players[i] = c
	if auth.Round != r.round {
		auth.Version = -1
	}
	r.send(i, auth.Version)
	r.send(1-i, len(r.game.Moves()))
	r.Unlock()
	defer func() {
		r.Lock()
		defer r.Unlock()
		if r.players[i] == c {
			r.players[i] = nil
			r.send(1-i, len(r.game.Moves()))
		}
	}()
	c.SetPongHandler(func(string) error { return c.SetReadDeadline(time.Now().Add(45 * time.Second)) })
	c.SetReadDeadline(time.Now().Add(45 * time.Second))
	finished := make(chan struct{})
	defer close(finished)
	go func() {
		t := time.NewTicker(12 * time.Second)
		defer t.Stop()
		for {
			select {
			case <-finished:
				return
			case <-t.C:
				if c.WriteControl(websocket.PingMessage, nil, time.Now().Add(2*time.Second)) != nil {
					c.Close()
					return
				}
			}
		}
	}()
	for {
		var q request
		if c.ReadJSON(&q) != nil {
			return
		}
		r.Lock()
		if r.players[i] != c || r.closed {
			r.Unlock()
			return
		}
		if q.Replay {
			r.send(i, -1)
		} else if r.apply(i, q) == nil {
			r.send(0, q.Version)
			r.send(1, q.Version)
		} else {
			r.send(i, -1)
		}
		r.Unlock()
	}
}
