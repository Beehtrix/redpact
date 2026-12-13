import type { ComponentProps } from "react";
import type { Test } from "@/api/generated/evidence";
import type { ReviewPanel } from "./review-panel";

type Example = ComponentProps<typeof ReviewPanel>;
const passed: Test = {
  name: "Unit tests",
  command: "go test ./...",
  mode: "in-process",
  status: "finished",
  result: "passed",
  state: "healthy",
  exitCode: 0,
  durationMs: 8420,
};
const web: Test = { ...passed, name: "Web", command: "npm run check", durationMs: 3920 };
const failed: Test = { ...web, result: "failed", state: "new_failure", exitCode: 1, base: { result: "passed", exitCode: 0 } };
const facts = { base: "main", branch: "feat/run-history", files: { changed: 8, insertions: 142, deletions: 36 } };
export const ready: Example = {
  report: { checkoutId: "history", state: "review", version: 3, facts: { ...facts, verdict: { state: "ready", reasons: [] } } },
  tests: [
    passed,
    web,
    { ...passed, name: "Lint", command: "golangci-lint run ./...", durationMs: 1220 },
    { ...passed, name: "Vet", command: "go vet ./...", durationMs: 785 },
  ],
  commits: [
    { message: "Preserve the selected run on refresh", sha: "20fa36e", author: "Alex Kim", at: "2026-12-10T10:10:00Z", verdict: "ready" },
    { message: "List recent runs by worktree", sha: "39edc8d", author: "Alex Kim", at: "2026-12-10T09:10:00Z", verdict: null },
  ],
  agents: [{ id: "review", role: "ask", cli: "codex", state: "exited", exitCode: 0 }],
};
export const blocked: Example = {
  report: {
    checkoutId: "cache",
    state: "draft",
    version: 0,
    facts: {
      ...facts,
      branch: "fix/cache",
      files: { changed: 2, insertions: 17, deletions: 4 },
      verdict: { state: "blocked", reasons: ["new_failures"] },
    },
  },
  tests: [failed, passed],
  commits: [
    { message: "Isolate the cache by checkout", sha: "13da371", author: "Sam Lee", at: "2026-12-11T09:15:00Z", verdict: "blocked" },
  ],
  agents: [],
};
export const running: Example = {
  report: {
    checkoutId: "setup",
    state: "draft",
    version: 0,
    facts: { ...facts, branch: "feat/setup", files: { changed: 1, insertions: 9, deletions: 0 }, verdict: null },
  },
  tests: [
    { name: "Unit tests", command: passed.command, mode: "in-process", status: "running" },
    { name: "Web", command: web.command, mode: "in-process", status: "queued" },
  ],
  agents: [{ id: "setup", role: "setup", cli: "claude", state: "running", exitCode: null }],
  commits: [],
};
export const examples = [ready, blocked, running];
export const items = examples.map(
  ({
    report: {
      checkoutId,
      facts: { branch, verdict },
    },
  }) => ({ checkoutId, branch, verdict }),
);
