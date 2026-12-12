import type { Meta, StoryObj } from "@storybook/react-vite";
import type { Graph } from "@/api/generated/git";
import { App } from "./app";
import { rows, paths } from "./review-examples";
import type { Workspace } from "./navigation";

const meta = {
  title: "Redpact/App",
  component: App,
  parameters: { layout: "fullscreen", docs: { story: { inline: false, height: "680px" } }, controls: { disable: true } },
  tags: ["autodocs", "!manifest"],
} satisfies Meta<typeof App>;
export default meta;
type Story = StoryObj<typeof meta>;

const projects: Workspace[] = ["Redpact", "Web console"].map((name, index) => ({
  id: String(index),
  name,
  repos: [{ id: String(index), known: true, name }],
}));
const history: [string, string, string, string][] = [
  ["93b1c79", "f84bd21", "Keep the selected run after refresh", "Alex Kim"],
  ["1601ae7", "03fde19", "Isolate each worktree’s cache", "Sam Lee"],
  ["f84bd21", "ae41498", "Group recent runs by branch", "Alex Kim"],
  ["03fde19", "ae41498", "Reuse the workspace volume", "Sam Lee"],
  ["ae41498", "2460b31", "Show setup progress for new projects", "Jamie Park"],
  ["2460b31", "88375fb", "Track changes to the base branch", "Alex Kim"],
  ["88375fb", "def0a27", "Include test duration in the report", "Sam Lee"],
  ["def0a27", "", "Record test runs by checkout", "Jamie Park"],
];
const graph: Graph = {
  repoId: "0",
  repo: "redpact",
  base: "main",
  truncated: false,
  commits: history.map(([sha, parent, message, author], index) => ({
    sha,
    parents: parent ? [parent] : [],
    message,
    author,
    at: new Date(Date.UTC(2026, 11, 12 - index)).toISOString(),
    verdict: null,
  })),
  branches: [
    ...rows.map((t, i) => ({ checkoutId: t.checkoutId, sha: history[[0, 1, 4][i]][0], name: t.branch, remote: false })),
    { checkoutId: null, sha: "2460b31", name: "main", remote: false },
  ],
};
const data: Record<string, unknown> = {
  projects,
  "reports/history": {
    checkoutId: "history",
    state: "review",
    version: 3,
    facts: {
      base: "main",
      commits: [graph.commits[0], graph.commits[2]],
      files: { changed: 8, insertions: 146, deletions: 32 },
      verdict: rows[0].verdict,
    },
    summary: {
      format: "text",
      text: "Keep the selected run after refresh\n\nThe run list now remembers the selected test run when you refresh the page. Switching branches shows the latest run for that worktree.\n\nIf a saved run is no longer available, the list opens the most recent run instead.",
    },
  },
  "checkouts/history/changes": {
    files: Array.from({ length: 8 }, (_, i) => ({
      path: paths[i],
      status: "modified",
      old: i === 0 ? ["function selectRun(runs, selected) {", "const run = runs[0]", "return run", "}"] : ["selectRun(runs)"],
      new:
        i === 0
          ? ["function selectRun(runs, selected) {", "const run = selected ?? runs[0]", "return run", "}"]
          : ["selectRun(runs, saved)"],
    })),
  },
  "agents/demo/output": [{ kind: "text", text: "The selected run is now saved per worktree. Refreshing the page restores it." }],
  "runs/demo": {
    status: "finished",
    verdict: rows[0].verdict,
    tests: [{ name: "Unit tests", status: "finished", result: "passed", command: "go test ./..." }],
  },
  "projects/0/inbox": { rows },
  "projects/1/inbox": { rows: [] },
  "repos/0/graph": graph,
  "repos/1/graph": { ...graph, commits: [], branches: [] },
  "repos/0/tests": {
    tests: [
      { name: "Unit tests", command: "go test ./..." },
      { name: "Web", command: "npm run check" },
      { name: "Go vet", command: "go vet ./..." },
      { name: "Lint", command: "golangci-lint run" },
    ],
  },
  "repos/1/tests": { tests: [] },
};
export const WorkspaceReview: Story = {
  args: {
    read: async (path) => (path.startsWith("agents/") ? data["agents/demo/output"] : (data[path] ?? [])),
    write: async (path) => (path.endsWith("/questions") ? { id: crypto.randomUUID(), state: "exited", session: "demo" } : { id: "demo" }),
  },
};
export const NoProjects: Story = { args: { read: async () => [] } };
export const Offline: Story = {
  args: {
    read: async () => {
      throw new Error("Offline");
    },
  },
};

export const FileChanges: Story = {
  args: WorkspaceReview.args,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole("tab", { name: "Diff" }));
    await canvas.findByRole("searchbox", { name: "Filter files" });
  },
};
export const Tests: Story = {
  args: WorkspaceReview.args,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole("tab", { name: "Tests" }));
    await canvas.findByText("go test ./...");
  },
};
export const AgentChat: Story = {
  args: WorkspaceReview.args,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole("button", { name: "Agent" }));
    await canvas.findByRole("textbox", { name: "Question" });
  },
};
export const Blocked: Story = { args: { ...WorkspaceReview.args, initialCheckout: "cache" } };
