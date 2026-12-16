package cli

import (
	"context"
	"encoding/json"
	"fmt"

	"github.com/wo658/redpact/internal/api"
)

// BaseApps reaches the base branch app of the repository holding a folder
// and answers with what `redpact app` prints.
type BaseApps interface {
	Get(ctx context.Context, dir string) (api.BaseAppOutput, error)
	Start(ctx context.Context, dir string) (api.BaseAppOutput, error)
	Stop(ctx context.Context, dir string) (api.BaseAppOutput, error)
}

// RuntimeBaseApps asks the runtime, which keeps the apps running.
type RuntimeBaseApps struct {
	Connect Connect
}

func (r RuntimeBaseApps) Get(ctx context.Context, dir string) (api.BaseAppOutput, error) {
	return r.call(ctx, dir, api.Client.BaseApp)
}

func (r RuntimeBaseApps) Start(ctx context.Context, dir string) (api.BaseAppOutput, error) {
	return r.call(ctx, dir, api.Client.StartBaseApp)
}

func (r RuntimeBaseApps) Stop(ctx context.Context, dir string) (api.BaseAppOutput, error) {
	return r.call(ctx, dir, api.Client.StopBaseApp)
}

func (r RuntimeBaseApps) call(ctx context.Context, dir string, ask func(api.Client, context.Context, string) (api.BaseAppOutput, error)) (api.BaseAppOutput, error) {
	client, err := r.Connect(ctx)
	if err != nil {
		return api.BaseAppOutput{}, err
	}
	return ask(client, ctx, dir)
}

// appCommand reads, starts or stops the repository's app running at the
// tip of its base branch.
func appCommand(ctx context.Context, args []string, env Env) int {
	action := ""
	if len(args) > 0 {
		action = args[0]
	}
	if len(args) > 1 {
		return argumentError(env.Stderr, "redpact app", "unexpected argument", args[1])
	}
	var call func(BaseApps, context.Context, string) (api.BaseAppOutput, error)
	switch action {
	case "":
		call = BaseApps.Get
	case "start":
		call = BaseApps.Start
	case "stop":
		call = BaseApps.Stop
	default:
		return argumentError(env.Stderr, "redpact app", "unknown action", action, "start", "stop")
	}
	if env.BaseApps == nil {
		writeAppJSON(env, api.BaseAppOutput{Error: &api.Problem{Code: "internal", Message: "base branch apps need Redpact's data folder, which this machine does not have"}})
		return ExitEnv
	}
	out, err := call(env.BaseApps, ctx, env.Dir)
	if err != nil {
		writeAppJSON(env, api.BaseAppOutput{Error: &api.Problem{Code: "internal", Message: err.Error()}})
		return ExitEnv
	}
	writeAppJSON(env, out)
	switch {
	case out.Error == nil:
		return ExitPassed
	case out.Error.Code == "no_worktree":
		return ExitInput
	default:
		return ExitEnv
	}
}

func writeAppJSON(env Env, out api.BaseAppOutput) {
	enc := json.NewEncoder(env.Stdout)
	enc.SetIndent("", "  ")
	enc.SetEscapeHTML(false)
	if err := enc.Encode(out); err != nil {
		fmt.Fprintf(env.Stderr, "redpact: cannot write output: %v\n", err)
	}
}
