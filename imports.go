package main

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"regexp"
	"sort"
	"strings"
	"sync"
	"time"
)

const batchSize = 25
const appAgent = "Walnut64/2.8.1 (+https://github.com/notBioMatic/Walnut64)"

type publicGame struct {
	WhiteFlair string `json:"whiteFlair,omitempty"`
	BlackFlair string `json:"blackFlair,omitempty"`
	ID         string `json:"id"`
	PGN        string `json:"pgn"`
	Date       int64  `json:"date"`
}

type gameLookup struct {
	mu       sync.Mutex
	client   *http.Client
	cooldown map[string]time.Time
}

var usernamePattern = regexp.MustCompile(`^[a-zA-Z0-9][a-zA-Z0-9_-]{0,29}$`)
var chessID = regexp.MustCompile(`^https://(?:www\.)?chess\.com/game/(live|daily)/([0-9]+|[a-fA-F0-9-]{36})$`)
var lichessID = regexp.MustCompile(`^[a-zA-Z0-9]{8}$`)
var archiveMonth = regexp.MustCompile(`/[0-9]{4}/(?:0[1-9]|1[0-2])$`)
var finishedPGN = regexp.MustCompile(`(?m)^\[Result "(1-0|0-1|1/2-1/2)"\]`)
var customStart = regexp.MustCompile(`(?m)^\[SetUp "1"\]`)

func usablePGN(pgn string) bool {
	return len(pgn) <= 250000 && finishedPGN.MatchString(pgn) && !customStart.MatchString(pgn)
}

func (s *gameLookup) httpClient() *http.Client {
	client := http.Client{}
	if s.client != nil {
		client.Transport = s.client.Transport
	}
	client.CheckRedirect = func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }
	return &client
}

var errUnavailable = errors.New("unavailable")

// Only fixed provider endpoints are contacted. Never follow URLs supplied
// in archive data, send desktop credentials, or hold the saved-game lock.
func (s *gameLookup) get(ctx context.Context, site, url string, limit int64, decode func(*json.Decoder) error) error {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return errUnavailable
	}
	req.Header.Set("User-Agent", appAgent)
	if site == "lichess" {
		req.Header.Set("Accept", "application/x-ndjson")
	} else {
		req.Header.Set("Accept", "application/json")
	}
	res, err := s.httpClient().Do(req)
	if err != nil {
		return errUnavailable
	}
	defer res.Body.Close()
	switch res.StatusCode {
	case 404:
		return errors.New("unknown")
	case 429:
		if s.cooldown == nil {
			s.cooldown = make(map[string]time.Time)
		}
		s.cooldown[site] = time.Now().Add(time.Minute)
		return errors.New("limited")
	case 200:
	default:
		return errUnavailable
	}
	r := &io.LimitedReader{R: res.Body, N: limit + 1}
	if err := decode(json.NewDecoder(r)); err != nil || r.N <= 0 {
		return errUnavailable
	}
	return nil
}

func (s *gameLookup) find(ctx context.Context, site, user, month string) ([]publicGame, error) {
	if !usernamePattern.MatchString(user) || (site != "lichess" && site != "chess") {
		return nil, errors.New("invalid")
	}
	var start time.Time
	if month != "" {
		var err error
		start, err = time.Parse("2006-01", month)
		if err != nil || start.Year() < 2000 {
			return nil, errors.New("invalid")
		}
	}
	if !s.mu.TryLock() {
		return nil, errors.New("busy")
	}
	defer s.mu.Unlock()
	if time.Now().Before(s.cooldown[site]) {
		return nil, errors.New("limited")
	}
	ctx, cancel := context.WithTimeout(ctx, 23*time.Second)
	defer cancel()
	games := []publicGame{}
	user = strings.ToLower(user)
	if site == "lichess" {
		url := fmt.Sprintf("https://lichess.org/api/games/user/%s?max=%d&perfType=ultraBullet,bullet,blitz,rapid,classical,correspondence&moves=true&tags=true&pgnInJson=true&clocks=false&evals=false&opening=false", user, batchSize)
		if month != "" {
			url += fmt.Sprintf("&since=%d&until=%d", start.UnixMilli(), start.AddDate(0, 1, 0).UnixMilli()-1)
		}
		err := s.get(ctx, site, url, 8<<20, func(d *json.Decoder) error {
			for {
				var g struct {
					Players          struct{ White, Black lichessPlayer }
					ID, PGN, Variant string
					CreatedAt        int64
				}
				if err := d.Decode(&g); err == io.EOF {
					return nil
				} else if err != nil {
					return err
				}
				if g.Variant == "standard" && lichessID.MatchString(g.ID) && usablePGN(g.PGN) && g.CreatedAt > 0 {
					games = append(games, publicGame{ID: "li-" + g.ID, PGN: g.PGN, Date: g.CreatedAt, WhiteFlair: g.Players.White.User.Flair, BlackFlair: g.Players.Black.User.Flair})
					if len(games) == batchSize {
						return nil
					}
				}
			}
		})
		return games, err
	}
	base := "https://api.chess.com/pub/player/" + user + "/games"
	var dates []string
	if month == "" {
		var index struct{ Archives []string }
		err := s.get(ctx, site, base+"/archives", 1<<20, func(d *json.Decoder) error { return d.Decode(&index) })
		if err != nil {
			return nil, err
		}
		for _, u := range index.Archives {
			if suffix := archiveMonth.FindString(u); suffix != "" {
				dates = append(dates, suffix)
			}
		}
		sort.Sort(sort.Reverse(sort.StringSlice(dates)))
		if len(dates) > 3 {
			dates = dates[:3]
		}
	} else {
		dates = []string{start.Format("/2006/01")}
	}
	for _, suffix := range dates {
		var monthGames struct {
			Games []struct {
				PGN, Rules, URL string
				End             int64 `json:"end_time"`
			}
		}
		err := s.get(ctx, site, base+suffix, 32<<20, func(d *json.Decoder) error { return d.Decode(&monthGames) })
		if err != nil {
			return nil, err
		}
		for _, g := range monthGames.Games {
			id := chessID.FindStringSubmatch(g.URL)
			if g.Rules == "chess" && id != nil && g.End > 0 && usablePGN(g.PGN) {
				games = append(games, publicGame{ID: "cc-" + id[1] + "-" + id[2], PGN: g.PGN, Date: g.End * 1000})
			}
		}
		if len(games) > 0 {
			break
		}
	}
	sort.SliceStable(games, func(i, j int) bool { return games[i].Date > games[j].Date })
	if len(games) > batchSize {
		games = games[:batchSize]
	}
	return games, nil
}

func (s *gameLookup) serve(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "no-store")
	var query struct{ Site, Username, Month string }
	if json.NewDecoder(http.MaxBytesReader(w, r.Body, 512)).Decode(&query) != nil {
		http.Error(w, "Invalid request", 400)
		return
	}
	games, err := s.find(r.Context(), query.Site, query.Username, query.Month)
	if err != nil {
		json.NewEncoder(w).Encode(map[string]string{"error": err.Error()})
		return
	}
	json.NewEncoder(w).Encode(map[string][]publicGame{"games": games})
}
