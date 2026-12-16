package store

import (
	"errors"
	"io/fs"
	"os"
	"path/filepath"
	"slices"

	"github.com/wo658/redpact/internal/evidence"
)

// BaseApps keeps which repositories want their base branch app running,
// as one file per repository in Dir (<data folder>/state/base-apps), named
// by its ID and holding its path, so a new runtime starts them again.
type BaseApps struct {
	Dir string
}

// Want records that the repository at repo wants its base app.
func (b BaseApps) Want(repo string) error {
	if err := os.MkdirAll(b.Dir, 0o755); err != nil {
		return err
	}
	return os.WriteFile(filepath.Join(b.Dir, evidence.RepoID(repo)), []byte(repo), 0o644)
}

// Unwant forgets it.
func (b BaseApps) Unwant(repo string) error {
	err := os.Remove(filepath.Join(b.Dir, evidence.RepoID(repo)))
	if errors.Is(err, fs.ErrNotExist) {
		return nil
	}
	return err
}

// Wanted lists the repositories that want their base app, sorted.
func (b BaseApps) Wanted() ([]string, error) {
	entries, err := os.ReadDir(b.Dir)
	if errors.Is(err, fs.ErrNotExist) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	var repos []string
	for _, e := range entries {
		if !e.Type().IsRegular() {
			continue
		}
		data, err := os.ReadFile(filepath.Join(b.Dir, e.Name()))
		if err != nil {
			return nil, err
		}
		repos = append(repos, string(data))
	}
	slices.Sort(repos)
	return repos, nil
}
