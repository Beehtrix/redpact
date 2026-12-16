package api

import (
	"context"
	"net/http"
	"net/url"

	"github.com/wo658/redpact/internal/checkout"
	"github.com/wo658/redpact/internal/runner"
	"github.com/wo658/redpact/internal/setup"
)

// BaseApps keeps repositories' apps running at the tip of their base
// branch; *runner.BaseApps is one. root is a folder of the repository.
type BaseApps interface {
	Get(ctx context.Context, root string) (checkout.BaseApp, error)
	Start(ctx context.Context, root string) (checkout.BaseApp, error)
	Stop(ctx context.Context, root string) (checkout.BaseApp, error)
}

func (o BaseAppOutput) answered() bool { return o.OK || o.Error != nil }

// BaseAppCodes are the error codes a base app request answers with.
var BaseAppCodes = []string{string(setup.NoWorktree), string(runner.GitMissing), "not_found", "internal"}

func (h *handler) getBaseApp(w http.ResponseWriter, r *http.Request) {
	h.baseApp(w, r, BaseApps.Get)
}

func (h *handler) startBaseApp(w http.ResponseWriter, r *http.Request) {
	h.baseApp(w, r, BaseApps.Start)
}

func (h *handler) stopBaseApp(w http.ResponseWriter, r *http.Request) {
	h.baseApp(w, r, BaseApps.Stop)
}

// baseApp answers with what call does to the app of the repository the
// path names.
func (h *handler) baseApp(w http.ResponseWriter, r *http.Request, call func(BaseApps, context.Context, string) (checkout.BaseApp, error)) {
	if h.BaseApps == nil {
		writeJSON(w, http.StatusServiceUnavailable, BaseAppOutput{Error: &Problem{Code: "internal", Message: "this runtime cannot run base branch apps"}})
		return
	}
	id := r.PathValue("repo")
	repo := ""
	for _, c := range h.Checkouts.List() {
		if c.Repo != "" && c.RepoID == id {
			repo = c.Repo
			break
		}
	}
	if repo == "" {
		writeJSON(w, http.StatusNotFound, BaseAppOutput{Error: &Problem{Code: "not_found", Message: "no repository " + id + " is known to this runtime"}})
		return
	}
	// A start goes on in the runtime whether or not the client waits.
	app, err := call(h.BaseApps, context.WithoutCancel(r.Context()), repo)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, BaseAppOutput{Error: &Problem{Code: "internal", Message: err.Error()}})
		return
	}
	writeJSON(w, http.StatusOK, BaseAppOutput{OK: true, App: &app})
}

// BaseApp reads the base branch app of the repository holding dir. A
// refusal is an answer, not an error: its Error says why; so for
// StartBaseApp and StopBaseApp.
func (c Client) BaseApp(ctx context.Context, dir string) (BaseAppOutput, error) {
	return c.baseAppCall(ctx, dir, http.MethodGet, "")
}

// StartBaseApp starts the base branch app of the repository holding dir.
func (c Client) StartBaseApp(ctx context.Context, dir string) (BaseAppOutput, error) {
	return c.baseAppCall(ctx, dir, http.MethodPost, ":start")
}

// StopBaseApp stops the base branch app of the repository holding dir.
func (c Client) StopBaseApp(ctx context.Context, dir string) (BaseAppOutput, error) {
	return c.baseAppCall(ctx, dir, http.MethodPost, ":stop")
}

func (c Client) baseAppCall(ctx context.Context, dir, method, verb string) (BaseAppOutput, error) {
	co, refused, err := c.checkoutOf(ctx, dir)
	if err != nil || refused != nil {
		return BaseAppOutput{Error: refused}, err
	}
	return ask[BaseAppOutput](ctx, c, method, "/api/v1/repos/"+url.PathEscape(co.RepoID)+"/baseApp"+verb, nil)
}
