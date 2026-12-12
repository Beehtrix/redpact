import type { Meta, StoryObj } from "@storybook/react-vite";
import { graph as exampleGraph, read as readCommit } from "./catalog/git-data";
import { App } from "./app";
import { rows, paths } from "./review-examples";
import type { Workspace } from "./navigation";

const meta = {
  title: "Redpact/Layout/AppShell",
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
const graph = { ...exampleGraph, repoId: "0" };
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
export const Default: Story = {
  args: {
    read: async (path, signal) => {
      if (path.includes("/commits/")) {
        return readCommit(path, signal);
      }
      return path.startsWith("agents/") ? data["agents/demo/output"] : (data[path] ?? []);
    },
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
  args: Default.args,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole("tab", { name: "Diff" }));
    await canvas.findByRole("searchbox", { name: "Filter files" });
  },
};
export const Tests: Story = {
  args: Default.args,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole("tab", { name: "Tests" }));
    await canvas.findByText("go test ./...");
  },
};
export const AgentChat: Story = {
  args: Default.args,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole("button", { name: "Agent" }));
    await canvas.findByRole("textbox", { name: "Question" });
  },
};
export const Blocked: Story = { args: { ...Default.args, initialCheckout: "cache" } };
