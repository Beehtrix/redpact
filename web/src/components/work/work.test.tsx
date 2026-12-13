import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { WorktreeList } from "./worktree-list";
import { ReviewPanel } from "./review-panel";
import { ReviewSummary } from "./review-summary";
import { ready, blocked, running, items } from "./examples";

afterEach(cleanup);

it("switches worktrees by checkout ID and honors the reported verdict", () => {
  const onSelect = vi.fn();
  render(<WorktreeList items={items} selectedId="history" onSelect={onSelect} />);
  fireEvent.click(screen.getByRole("button", { name: /fix\/cache.*Blocked/ }));
  expect(onSelect).toHaveBeenCalledWith("cache");
});

it("compares failure with the base without interpreting command text", () => {
  render(<ReviewPanel {...blocked} />);
  fireEvent.click(screen.getByRole("button", { name: /Web/ }));
  expect(screen.getByText("Exit code 1")).toBeDefined();
  expect(screen.getByText("Passed on main")).toBeDefined();
  expect(screen.queryByRole("button", { name: /^Merge\b/ })).toBeNull();
});

it("resets evidence on checkout changes", () => {
  const { rerender } = render(<ReviewPanel {...ready} />);
  fireEvent.mouseDown(screen.getByRole("tab", { name: "Commits" }), { button: 0 });
  expect(screen.getByText("Preserve the selected run on refresh")).toBeDefined();
  rerender(<ReviewPanel {...running} />);
  expect(screen.getByText("Queued")).toBeDefined();
  expect(screen.queryByText("Ready")).toBeNull();
});

it("requests a merge directly when provided and suppresses repeat actions while merging", () => {
  const onMerge = vi.fn();
  const { rerender } = render(<ReviewSummary report={ready.report} onMerge={onMerge} />);
  fireEvent.click(screen.getByRole("button", { name: "Merge into main" }));
  expect(onMerge).toHaveBeenCalledWith("history");
  rerender(<ReviewSummary report={{ ...ready.report, state: "merging" }} onMerge={onMerge} />);
  expect(screen.queryByRole("button", { name: /^Merge\b/ })).toBeNull();
});

it("keeps a ready verdict when a failed test is also broken on the base", () => {
  render(<ReviewPanel {...ready} tests={[{ ...blocked.tests[0], state: "broken_on_base", base: { result: "failed", exitCode: 1 } }]} />);
  expect(screen.getByText("Ready")).toBeDefined();
  fireEvent.click(screen.getByRole("button", { name: /Web.*Failed/ }));
  expect(screen.getByText("Also failed on main")).toBeDefined();
});

it("shows the active agent and role for this worktree", () => {
  render(<ReviewPanel {...running} />);
  fireEvent.mouseDown(screen.getByRole("tab", { name: "Agents" }), { button: 0 });
  expect(screen.getByText("Claude · Setup")).toBeDefined();
  expect(screen.getByText("Running")).toBeDefined();
});

it("names the actual merge destination", () => {
  render(<ReviewSummary report={{ ...ready.report, facts: { ...ready.report.facts, base: "release/next" } }} onMerge={vi.fn()} />);
  expect(screen.getByRole("button", { name: "Merge into release/next" }).querySelector("svg")).toBeNull();
});
