import type { Meta, StoryObj } from "@storybook/react-vite";
import { graph as exampleGraph, read as readCommit } from "./catalog/git-data";
import { screen } from "storybook/test";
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
    id: "history",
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
  "checkouts/history": { id: "history", projectId: "0", repoId: "0", report: rows[0].report, verdict: rows[0].verdict },
  "projects/0/stack": {
    projectId: "0",
    services: [
      { name: "api", kind: "app", state: "ready", uses: ["postgres"], instances: [{ state: "running" }], variants: [] },
      { name: "postgres", kind: "container", state: "ready", uses: [], instances: [{ state: "running" }], variants: [] },
    ],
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
      if (path.endsWith("/diagram")) {
        return null;
      }
      if (path.includes("/commits/")) {
        return readCommit(path, signal);
      }
      return path.startsWith("agents/") ? data["agents/demo/output"] : (data[path] ?? []);
    },
    write: async (path) => {
      if (path.endsWith("/questions")) {
        return { id: crypto.randomUUID(), state: "exited", session: "demo" };
      }
      if (path.endsWith(":checkSettings")) {
        return {
          ok: true,
          state: "passed",
          tests: [{ name: "unit", result: "passed", command: "go test ./...", exitCode: 0, logTail: "" }],
        };
      }
      if (path.endsWith(":applySettings")) {
        return { ok: true };
      }
      if (path.endsWith(":deliver")) {
        return { state: "merged" };
      }
      if (path === "checkouts") {
        return { id: "history", projectId: "0", repoId: "0" };
      }
      return { id: "demo" };
    },
  },
};
export const NoProjects: Story = {
  args: {
    read: async () => [],
    write: async () => {
      throw new Error("Offline");
    },
  },
};
export const Offline: Story = {
  args: {
    write: NoProjects.args?.write,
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

async function openSidebar({ canvas, userEvent }: Parameters<NonNullable<Story["play"]>>[0]) {
  await canvas.findByRole("tab", { name: "Report" });
  if (!canvas.queryByRole("button", { name: "Settings" })) {
    await userEvent.click(canvas.getByRole("button", { name: "Toggle sidebar" }));
  }
}

export const Infrastructure: Story = {
  args: Default.args,
  play: async (ctx) => {
    await openSidebar(ctx);
    await ctx.userEvent.click(await screen.findByRole("button", { name: "Infrastructure" }));
    await ctx.canvas.findByRole("heading", { name: "Infrastructure" });
  },
};
export const Settings: Story = {
  args: Default.args,
  play: async (ctx) => {
    await openSidebar(ctx);
    await ctx.userEvent.click(await screen.findByRole("button", { name: "Settings" }));
    await screen.findByRole("switch", { name: "Dark mode" });
  },
};

const matchingPaths = ["billing", "profile"].map((folder) => "packages/workspace/src/components/" + folder + "/index.ts");
export const DesktopReview: Story = {
  args: {
    ...Default.args,
    read: async (path, signal) => {
      if (path === "projects/0/inbox") {
        return {
          rows: [{ ...rows[0], files: matchingPaths.map((name) => ({ path: name, insertions: 1, deletions: 1 })) }, ...rows.slice(1)],
        };
      }
      if (path === "checkouts/history/changes") {
        return {
          files: matchingPaths.map((name) => ({
            path: name,
            status: "modified",
            old: ["export { defaults } from './config'"],
            new: ["export { defaults, options } from './config'"],
          })),
        };
      }
      const value = await Default.args!.read!(path, signal);
      if (path === "reports/history") {
        const view = value as { facts: object };
        return { ...view, facts: { ...view.facts, files: { changed: 2, insertions: 2, deletions: 2 } } };
      }
      return value;
    },
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole("button", { name: "Agent" }));
    await userEvent.click(await canvas.findByRole("tab", { name: "Diff" }));
    await canvas.findByRole("navigation", { name: "Changed files" });
  },
};
