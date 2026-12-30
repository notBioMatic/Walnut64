package main

import (
	"errors"
	"os"
	"path/filepath"
)

const (
	appName = "Walnut64"
	// Read-only save directories from 2.5–2.6.0 and earlier installations.
	previousName = "Woodpush"
	legacyName   = "KnightShift"
)

func importPreviousGames(roaming, local string) error {
	dest := filepath.Join(roaming, appName)
	for _, dir := range []string{
		filepath.Join(roaming, previousName),
		filepath.Join(roaming, legacyName),
		filepath.Join(local, legacyName),
	} {
		if _, err := os.Stat(filepath.Join(dest, "games.json")); !errors.Is(err, os.ErrNotExist) {
			return err
		}
		if err := migrateSaves(dir, dest); err != nil {
			return err
		}
	}
	return nil
}

func migrateSaves(cacheDir, configDir string) error {
	source := filepath.Join(cacheDir, "games.json")
	target := filepath.Join(configDir, "games.json")
	data, err := os.ReadFile(source)
	if errors.Is(err, os.ErrNotExist) {
		return nil
	}
	if err != nil {
		return err
	}
	if err := os.MkdirAll(configDir, 0700); err != nil {
		return err
	}
	tmp, err := os.CreateTemp(configDir, ".games-*.tmp")
	if err != nil {
		return err
	}
	tmpName := tmp.Name()
	defer os.Remove(tmpName)
	if err = tmp.Chmod(0600); err == nil {
		_, err = tmp.Write(data)
	}
	if err == nil {
		err = tmp.Sync()
	}
	if closeErr := tmp.Close(); err == nil {
		err = closeErr
	}
	if err != nil {
		return err
	}
	if err = os.Link(tmpName, target); err != nil && !errors.Is(err, os.ErrExist) {
		return err
	}
	return nil
}
