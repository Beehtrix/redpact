package api

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"testing"

	"github.com/wo658/redpact/internal/checkout"
)

type fakeBaseApps struct {
	calls []string
	err   error
}

func (f *fakeBaseApps) answer(call, root string) (checkout.BaseApp, error) {
	f.calls = append(f.calls, call+" "+root)
	if f.err != nil {
		return checkout.BaseApp{}, f.err
	}
	state := checkout.BaseAppStateRunning
	if call == "stop" {
		state = checkout.BaseAppStateStopped
	}
	return checkout.BaseApp{RepoID: "r1", Repo: root, State: state}, nil
}

func (f *fakeBaseApps) Get(_ context.Context, root string) (checkout.BaseApp, error) {
	return f.answer("get", root)
}

func (f *fakeBaseApps) Start(_ context.Context, root string) (checkout.BaseApp, error) {
	return f.answer("start", root)
}

func (f *fakeBaseApps) Stop(_ context.Context, root string) (checkout.BaseApp, error) {
	return f.answer("stop", root)
}

// The test server knows repository r1 at /repo.
func TestBaseAppRoutes(t *testing.T) {
	tests := []struct {
		name       string
		method     string
		path       string
		err        error
		wantStatus int
		wantCall   string
		wantState  checkout.BaseAppState
		wantErr    string
	}{
		{name: "reads", method: http.MethodGet, path: "/api/v1/repos/r1/baseApp",
			wantStatus: http.StatusOK, wantCall: "get /repo", wantState: checkout.BaseAppStateRunning},
		{name: "starts", method: http.MethodPost, path: "/api/v1/repos/r1/baseApp:start",
			wantStatus: http.StatusOK, wantCall: "start /repo", wantState: checkout.BaseAppStateRunning},
		{name: "stops", method: http.MethodPost, path: "/api/v1/repos/r1/baseApp:stop",
			wantStatus: http.StatusOK, wantCall: "stop /repo", wantState: checkout.BaseAppStateStopped},
		{name: "an unknown repository", method: http.MethodPost, path: "/api/v1/repos/nope/baseApp:start",
			wantStatus: http.StatusNotFound, wantErr: "not_found"},
		{name: "the service fails", method: http.MethodPost, path: "/api/v1/repos/r1/baseApp:start", err: errors.New("disk full"),
			wantStatus: http.StatusInternalServerError, wantCall: "start /repo", wantErr: "internal"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			s := newServer(t, nil)
			s.baseApps.err = tt.err
			resp := s.do(t, tt.method, tt.path, "", nil)
			body := readBody(t, resp)
			if resp.StatusCode != tt.wantStatus {
				t.Fatalf("status %d, want %d: %s", resp.StatusCode, tt.wantStatus, body)
			}
			var out BaseAppOutput
			if err := json.Unmarshal([]byte(body), &out); err != nil {
				t.Fatal(err)
			}
			if tt.wantCall != "" && (len(s.baseApps.calls) != 1 || s.baseApps.calls[0] != tt.wantCall) {
				t.Errorf("calls = %v, want %q", s.baseApps.calls, tt.wantCall)
			}
			if tt.wantErr != "" {
				if out.OK || out.Error == nil || out.Error.Code != tt.wantErr {
					t.Fatalf("answer = %s, want error %s", body, tt.wantErr)
				}
				return
			}
			if !out.OK || out.App == nil || out.App.State != tt.wantState {
				t.Fatalf("answer = %s", body)
			}
		})
	}
}
