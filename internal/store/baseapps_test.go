package store

import (
	"path/filepath"
	"slices"
	"testing"
)

func TestBaseApps(t *testing.T) {
	b := BaseApps{Dir: filepath.Join(t.TempDir(), "state", "base-apps")}
	if got, err := b.Wanted(); err != nil || len(got) != 0 {
		t.Fatalf("before any: %v, %v", got, err)
	}
	for _, repo := range []string{"/src/web", "/src/api", "/src/web"} {
		if err := b.Want(repo); err != nil {
			t.Fatal(err)
		}
	}
	if got, err := b.Wanted(); err != nil || !slices.Equal(got, []string{"/src/api", "/src/web"}) {
		t.Fatalf("after want: %v, %v", got, err)
	}
	if err := b.Unwant("/src/web"); err != nil {
		t.Fatal(err)
	}
	if err := b.Unwant("/src/web"); err != nil {
		t.Fatalf("unwanting twice: %v", err)
	}
	if got, _ := b.Wanted(); !slices.Equal(got, []string{"/src/api"}) {
		t.Fatalf("after unwant: %v", got)
	}
}
