package cli

import (
	"context"
	"encoding/json"
	"errors"
	"strings"
	"testing"

	"github.com/wo658/redpact/internal/api"
)

type fakeBaseApps struct {
	calls []string
	out   api.BaseAppOutput
	err   error
}

func (f *fakeBaseApps) answer(call, dir string) (api.BaseAppOutput, error) {
	f.calls = append(f.calls, call+" "+dir)
	return f.out, f.err
}

func (f *fakeBaseApps) Get(_ context.Context, dir string) (api.BaseAppOutput, error) {
	return f.answer("get", dir)
}

func (f *fakeBaseApps) Start(_ context.Context, dir string) (api.BaseAppOutput, error) {
	return f.answer("start", dir)
}

func (f *fakeBaseApps) Stop(_ context.Context, dir string) (api.BaseAppOutput, error) {
	return f.answer("stop", dir)
}

func TestApp(t *testing.T) {
	var running api.BaseAppOutput
	if err := json.Unmarshal([]byte(`{"ok": true, "app": {"repoId": "r1", "repo": "/src", "state": "running", "url": "http://127.0.0.1:50001"}}`), &running); err != nil {
		t.Fatal(err)
	}
	tests := []struct {
		name     string
		args     []string
		apps     *fakeBaseApps
		wantCall string
		wantCode int
		wantErr  string
	}{
		{name: "reads the app", apps: &fakeBaseApps{out: running}, wantCall: "get /wt/sub"},
		{name: "starts it", args: []string{"start"}, apps: &fakeBaseApps{out: running}, wantCall: "start /wt/sub"},
		{name: "stops it", args: []string{"stop"}, apps: &fakeBaseApps{out: running}, wantCall: "stop /wt/sub"},
		{name: "outside a worktree is an input problem", apps: &fakeBaseApps{out: api.BaseAppOutput{Error: &api.Problem{Code: "no_worktree", Message: "x"}}},
			wantCall: "get /wt/sub", wantCode: ExitInput, wantErr: "no_worktree"},
		{name: "a refusal exits as the environment", apps: &fakeBaseApps{out: api.BaseAppOutput{Error: &api.Problem{Code: "not_found", Message: "x"}}},
			wantCall: "get /wt/sub", wantCode: ExitEnv, wantErr: "not_found"},
		{name: "the runtime cannot be reached", apps: &fakeBaseApps{err: errors.New("cannot reach the runtime")},
			wantCall: "get /wt/sub", wantCode: ExitEnv, wantErr: "internal"},
		{name: "an unknown action", args: []string{"restart"}, apps: &fakeBaseApps{}, wantCode: ExitInput},
		{name: "too many arguments", args: []string{"start", "now"}, apps: &fakeBaseApps{}, wantCode: ExitInput},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			args := append([]string{"app"}, tt.args...)
			var stdout, stderr strings.Builder
			code := Run(context.Background(), args, Env{Dir: "/wt/sub", Stdout: &stdout, Stderr: &stderr, BaseApps: tt.apps})
			if code != tt.wantCode {
				t.Fatalf("exit %d, want %d: %s%s", code, tt.wantCode, stdout.String(), stderr.String())
			}
			if tt.wantCall == "" {
				if len(tt.apps.calls) != 0 || stdout.Len() != 0 {
					t.Fatalf("calls %v, stdout %q", tt.apps.calls, stdout.String())
				}
				return
			}
			if len(tt.apps.calls) != 1 || tt.apps.calls[0] != tt.wantCall {
				t.Fatalf("calls = %v, want %q", tt.apps.calls, tt.wantCall)
			}
			tt.apps.calls = nil
			out := outputOf(t, args, Env{Dir: "/wt/sub", BaseApps: tt.apps})
			if tt.wantErr != "" {
				e, _ := out["error"].(map[string]any)
				if out["ok"] != false || e["code"] != tt.wantErr {
					t.Fatalf("output %v, want error %s", out, tt.wantErr)
				}
				return
			}
			app, _ := out["app"].(map[string]any)
			if out["ok"] != true || app["url"] != "http://127.0.0.1:50001" {
				t.Fatalf("output %v", out)
			}
		})
	}
}

func TestAppWithoutADataFolder(t *testing.T) {
	var stdout, stderr strings.Builder
	if code := Run(context.Background(), []string{"app"}, Env{Dir: "/wt", Stdout: &stdout, Stderr: &stderr}); code != ExitEnv || !strings.Contains(stdout.String(), `"internal"`) {
		t.Fatalf("without base apps: %d %s", code, stdout.String())
	}
}
