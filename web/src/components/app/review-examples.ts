import type { Tree } from "./navigation";
export const paths = [
  "web/src/run-list.tsx",
  "web/src/run-list.test.tsx",
  "web/src/selection.ts",
  "web/src/selection.test.ts",
  "web/src/history.ts",
  "web/src/history.test.ts",
  "web/src/run.tsx",
  "web/src/run.test.tsx",
];
const common = { base: "main", path: "/projects/redpact", report: null, run: null };
export const rows: Tree[] = [
  {
    ...common,
    files: paths.map((path, i) => ({ path, insertions: [32, 42, 12, 20, 8, 14, 10, 8][i], deletions: [12, 2, 4, 0, 4, 0, 10, 0][i] })),
    report: { id: "history", state: "review", submittedAt: "2026-12-10" },
    checkoutId: "history",
    repoId: "0",
    repo: "redpact",
    branch: "feat/run-history",
    group: "needs_you",
    verdict: { state: "ready", reasons: [] },
  },
  {
    ...common,
    checkoutId: "cache",
    repoId: "0",
    repo: "redpact",
    branch: "fix/cache",
    group: "blocked",
    verdict: { state: "blocked", reasons: ["new_failures"] },
  },
  { ...common, checkoutId: "setup", repoId: "0", repo: "redpact", branch: "feat/setup", group: "in_progress", verdict: null },

  { ...common, checkoutId: "usage", repoId: "0", repo: "redpact", branch: "docs/usage", group: "unsubmitted", verdict: null },
  {
    ...common,
    checkoutId: "retry",
    repoId: "0",
    repo: "redpact",
    branch: "fix/retry",
    group: "done",
    reasons: [{ kind: "pr_open" }],
    verdict: null,
  },
  {
    ...common,
    checkoutId: "logs",
    repoId: "0",
    repo: "redpact",
    branch: "feat/logs",
    group: "done",
    reasons: [{ kind: "merged" }],
    verdict: null,
  },
];
