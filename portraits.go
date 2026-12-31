package main

import (
	"context"
	"encoding/json"
	"io"
	"net/http"
	"regexp"
	"strings"
	"time"
)

// Accept only a Chess.com upload path returned by the public profile API,
// or a Lichess flair identifier from the exported game. No caller-supplied URLs.
var chessPicture = regexp.MustCompile(`^https://images\.chesscomfiles\.com/uploads/v1/user/[a-zA-Z0-9_.-]{1,220}$`)
var flairCode = regexp.MustCompile(`^[a-z0-9-]+\.[a-z0-9-]+$`)

type lichessPlayer struct {
	User struct{ Flair string }
}

func (s *gameLookup) pictureURL(ctx context.Context, site, name, flair string) string {
	if !usernamePattern.MatchString(name) || time.Now().Before(s.cooldown[site]) {
		return ""
	}
	switch site {
	case "lichess":
		if len(flair) <= 100 && flairCode.MatchString(flair) {
			return "https://lichess.org/assets/flair/img/" + flair + ".webp"
		}
	case "chess":
		var profile struct{ Avatar string }
		err := s.get(ctx, site, "https://api.chess.com/pub/player/"+strings.ToLower(name), 256<<10, func(d *json.Decoder) error { return d.Decode(&profile) })
		if err == nil && chessPicture.MatchString(profile.Avatar) {
			return profile.Avatar
		}
	}
	return ""
}

func (s *gameLookup) portrait(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")
	var q struct{ Site, Username, Flair string }
	if json.NewDecoder(http.MaxBytesReader(w, r.Body, 512)).Decode(&q) != nil {
		http.Error(w, "Invalid request", 400)
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), 8*time.Second)
	defer cancel()
	data := s.downloadPortrait(ctx, q.Site, q.Username, q.Flair)
	if len(data) == 0 {
		w.WriteHeader(http.StatusNoContent)
		return
	}
	w.Header().Set("Content-Type", http.DetectContentType(data))
	w.Write(data)
}

func (s *gameLookup) downloadPortrait(ctx context.Context, site, name, flair string) []byte {
	if !s.mu.TryLock() {
		return nil
	}
	url := s.pictureURL(ctx, site, name, flair)
	s.mu.Unlock()
	if url == "" {
		return nil
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return nil
	}
	req.Header.Set("User-Agent", appAgent)
	res, err := s.httpClient().Do(req)
	if err != nil {
		return nil
	}
	defer res.Body.Close()
	const maxSize = 512 << 10
	if res.StatusCode != http.StatusOK || res.ContentLength > maxSize {
		return nil
	}
	data, err := io.ReadAll(io.LimitReader(res.Body, maxSize+1))
	if err != nil || len(data) > maxSize {
		return nil
	}
	switch http.DetectContentType(data) {
	case "image/png", "image/jpeg", "image/webp", "image/gif":
		return data
	}
	return nil
}
