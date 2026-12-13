package e2e_test

import (
	"encoding/json"
	"path/filepath"
	"testing"
	"time"

	"github.com/wo658/redpact/internal/evidence"
)

func TestReviewChat(t *testing.T) {
	if testing.Short() {
		t.Skip("runs a runtime and Git")
	}
	home, err := filepath.EvalSymlinks(t.TempDir())
	if err != nil {
		t.Fatal(err)
	}
	claude := newFakeClaude(t)
	env := gitEnv("REDPACT_HOME="+home, "REDPACT_NO_RUNTIME=", claude.path())
	info := serve(t, home, env)
	_, feat := conflictingRepo(t)
	redpact(t, feat, env, "test")
	if r := redpact(t, feat, env, "result", "--summary", "<p>Update a.txt</p>"); r.code != 0 {
		t.Fatal(r.stdout, r.stderr)
	}
	id := evidence.CheckoutID(feat)
	var session string
	for _, step := range []struct{ message, decision string }{
		{"What changed?", "false"},
		{"Keep the first line unchanged.", "true"},
	} {
		claude.plan(t, `echo '{"type":"result","subtype":"success","is_error":false,"structured_output":{"reply":"Reviewed.","requestChanges":`+step.decision+`}}'`)
		payload, err := json.Marshal(map[string]string{"message": step.message, "session": session})
		if err != nil {
			t.Fatal(err)
		}
		var rec evidence.AgentRecord
		code := call(t, info, "POST", "/api/v1/checkouts/"+id+"/questions", string(payload), &rec)
		if code != 202 || rec.Session == "" || (session != "" && rec.Session != session) {
			t.Fatalf("chat %d: %+v", code, rec)
		}
		session = rec.Session
		deadline := time.Now().Add(15 * time.Second)
		for rec.State == evidence.AgentStateRunning && time.Now().Before(deadline) {
			var agents []evidence.AgentRecord
			get(t, info, "/api/v1/agents?checkout="+id, &agents)
			for _, a := range agents {
				if a.ID == rec.ID {
					rec = a
				}
			}
			if rec.State == evidence.AgentStateRunning {
				time.Sleep(20 * time.Millisecond)
			}
		}
		if rec.State != evidence.AgentStateExited {
			t.Fatalf("agent: %+v", rec)
		}
		r := delivered(t, info, id)
		if step.decision == "false" {
			if r.State != "review" || len(r.ChangeRequests) != 0 {
				t.Fatalf("question altered review: %+v", r)
			}
			continue
		}
		if r.State != "draft" || len(r.ChangeRequests) != 1 || r.ChangeRequests[0].Body != step.message {
			t.Fatalf("request: %+v", r)
		}
		var items []evidence.AgentItem
		get(t, info, "/api/v1/agents/"+rec.ID+"/output", &items)
		if len(items) != 2 || items[1].Text != "Change request recorded." {
			t.Fatalf("receipt: %+v", items)
		}
	}
}
