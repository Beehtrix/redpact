import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { GitGraph, FileViewer } from "../git-graph";

afterEach(cleanup);

it("selects a commit from the graph and shows its parents", async () => {
  const commit = { sha: "ab12345", parents: ["0123456"], message: "Fix cache", author: "Alex", at: "2026-12-12", verdict: null };
  const read = vi.fn(async () => ({ files: [], truncated: false }));
  render(<GitGraph graph={{ repoId: "1", repo: "demo", base: "main", branches: [], commits: [commit], truncated: false }} read={read} />);
  fireEvent.click(screen.getByRole("button", { name: /Fix cache/ }));
  expect(await screen.findByText("0123456")).toBeDefined();
});

it("opens a file at a commit and escapes each path segment", async () => {
  const read = vi.fn(async (path: string) => (path.endsWith("/tree") ? { paths: ["src/a #1.ts"] } : { lines: ["const count = 2"] }));
  render(<FileViewer read={read} path="repos/demo/commits/abc" />);
  fireEvent.click(await screen.findByRole("button", { name: "src/a #1.ts" }));
  expect(await screen.findByText("const count = 2")).toBeDefined();
  expect(read).toHaveBeenCalledWith("repos/demo/commits/abc/files/src/a%20%231.ts", expect.anything());
});

it("registers the graph and both detail views", async () => {
  const groups = import.meta.glob<{ default: { title: string } }>("./git*.stories.tsx");
  const stories = await Promise.all(Object.values(groups).map((load) => load()));
  expect(stories.map((story) => story.default.title).toSorted()).toEqual([
    "Redpact/Git Graph/CommitDetail",
    "Redpact/Git Graph/FileViewer",
    "Redpact/Git Graph/Graph",
  ]);
});

it("shows a compact history with persistent detail tabs and keyboard navigation", async () => {
  const { graph, read } = await import("./git-data");
  render(<GitGraph graph={graph} read={read} />);
  expect(screen.getByText("Description")).toBeDefined();
  expect(screen.getByRole("separator", { name: "History height" })).toBeDefined();
  const first = screen.getByRole("button", { name: /Restore the selected run/ });
  expect(first.getAttribute("aria-pressed")).toBe("true");
  fireEvent.mouseDown(screen.getByRole("tab", { name: "Changes" }));
  fireEvent.keyDown(first, { key: "ArrowDown" });
  expect(screen.getByRole("button", { name: /Isolate the worktree cache/ }).getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByRole("tab", { name: "Changes", selected: true })).toBeDefined();
});
