import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ready } from "@/components/work/examples";
import { ReviewOverview } from "../review-overview";
import { ChatPanel } from "../chat-panel";
import { rows } from "../review-examples";
import { DiffPreview, stats } from "./diff-preview";
import { TestsPreview } from "./tests-preview";

const title = "Keep the selected test run after refresh";
const body =
  "The selected run now stays open when you refresh the page. Each worktree remembers its own selection.\n\nIf a saved run is no longer available, the latest run opens instead.";
type Scenario = "ready" | "blocked" | "stale" | "html" | "empty" | "loading" | "error";

function ReportPreview({ state = "ready" }: { state?: Scenario }) {
  const [target, setTarget] = useState<{ name: "Diff" | "Chat" | "Tests"; file?: string }>();
  const empty = state === "empty" || state === "loading" || state === "error";
  const blocked = state === "blocked";
  const html = state === "html";
  const text = html
    ? "<style>body{font:15px/1.6 system-ui;color:#26262b;margin:16px}</style><h3>Run selection</h3><p>" + body + "</p>"
    : title + "\n\n" + body;
  if (target && target.name !== "Chat") {
    return (
      <div className="flex h-dvh flex-col">
        <Button variant="ghost" size="sm" className="m-2 self-start" onClick={() => setTarget(undefined)}>
          Back to report
        </Button>
        <div className="min-h-0 flex-1 overflow-auto">
          {target.name === "Tests" ? <TestsPreview state={blocked ? "failed" : "passed"} /> : <DiffPreview filePath={target.file} />}
        </div>
      </div>
    );
  }
  return (
    <div className="relative flex h-dvh bg-card">
      <div className="@container min-w-0 flex-1 overflow-auto">
        <ReviewOverview
          tree={{ ...rows[0], files: stats, report: state === "empty" ? null : rows[0].report }}
          view={
            empty
              ? null
              : {
                  version: 3,
                  summary: { format: html ? "html" : "text", text, at: "2026-12-10", stale: state === "stale" },
                  facts: { files: { changed: 3, insertions: 4, deletions: 2 }, commits: ready.commits },
                }
          }
          title={empty ? "" : title}
          base="main"
          status={empty || state === "stale" ? null : blocked ? "blocked" : "ready"}
          tests={blocked ? 2 : 4}
          open={(name, file) => setTarget({ name, file })}
          loading={state === "loading"}
          failed={state === "error"}
        />
      </div>
      {target?.name === "Chat" && (
        <ChatPanel
          path="checkouts/history"
          onClose={() => setTarget(undefined)}
          onSent={() => {}}
          read={async () => [{ kind: "text", text: body }]}
          write={async () => ({ id: crypto.randomUUID(), state: "exited", session: "history" })}
        />
      )}
    </div>
  );
}
const meta = {
  title: "Redpact/Worktree/Report",
  component: ReportPreview,
  parameters: { layout: "fullscreen" },
  render: (args) => <ReportPreview key={args.state} {...args} />,
} satisfies Meta<typeof ReportPreview>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Ready: Story = {};
export const Blocked: Story = { args: { state: "blocked" } };
export const Stale: Story = { args: { state: "stale" } };
export const Html: Story = { args: { state: "html" } };
export const Empty: Story = { args: { state: "empty" } };
export const Loading: Story = { args: { state: "loading" } };
export const LoadError: Story = { args: { state: "error" } };
