import type { Graph, FileChange } from "@/api/generated/git";
import type { Read } from "../resource";

const commits = [
  ["9dbea37", "839d451", "Restore the selected run after refresh", "Alex Kim"],
  ["1b54f37", "839d451", "Isolate the worktree cache", "Sam Lee"],
  ["839d451", "150a58b", "Group recent runs by branch", "Alex Kim"],
  ["150a58b", "b2e91a7", "Merge branch 'feat/test-history'", "Jamie Park"],
  ["ec7b813", "765ab1e", "Add a test history view", "Jamie Park"],
  ["b2e91a7", "a837ca9", "Show progress while preparing a workspace", "Sam Lee"],
  ["765ab1e", "a837ca9", "Order test runs by start time", "Jamie Park"],
  ["a837ca9", "413fe21", "Merge branch 'fix/checkout-paths'", "Alex Kim"],
  ["413fe21", "63ae8ce", "Keep service logs with each run", "Alex Kim"],
  ["a1c8fd5", "63ae8ce", "Handle paths containing spaces", "Sam Lee"],
  ["63ae8ce", "77ec44b", "Record checkout metadata", "Jamie Park"],
  ["77ec44b", "76c8d0b", "Use the configured base branch", "Alex Kim"],
  ["76c8d0b", "", "Register local worktrees", "Alex Kim"],
];
export const graph: Graph = {
  repo: "redpact",
  repoId: "demo",
  base: "main",
  truncated: false,
  commits: commits.map(([sha, parent, message, author], index) => ({
    sha,
    parents: parent ? [parent, ...(index === 3 ? ["ec7b813"] : index === 7 ? ["a1c8fd5"] : [])] : [],
    message,
    author,
    at: new Date(Date.UTC(2026, 11, 12, 9, 48 - index * 97)).toISOString(),
    verdict: null,
  })),
  branches: [
    ...["feat/run-history", "fix/cache", "main"].map((name, i) => ({ name, sha: commits[i][0], checkoutId: null, remote: false })),
    { name: "origin/main", sha: "150a58b", remote: true, checkoutId: null },
    { name: "feat/test-history", sha: "ec7b813", remote: false, checkoutId: null },
    { name: "fix/checkout-paths", sha: "a1c8fd5", remote: false, checkoutId: null },
  ],
};
const files: FileChange[] = commits.map(([, parent, message], i) => ({
  path: ["web/src/history.ts", "web/src/cache.ts", "web/src/runs.ts", "README.md"][i] ?? "src/checkout-" + i + ".ts",
  status: parent ? "modified" : "added",
  old: parent ? ["export const enabled = false"] : null,
  new: parent ? ["// " + message, "export const enabled = true"] : ["# Test history"],
}));
const historyChanges: FileChange[] = [
  {
    ...files[0],
    old: ["export function currentRun(runs) {", "  return runs[0]", "}"],
    new: [
      "export function currentRun(runs, savedId) {",
      "  const selected = runs.find(run => run.id === savedId)",
      "  return selected ?? runs[0]",
      "}",
    ],
  },
  {
    path: "web/src/hooks/use-history.ts",
    status: "added",
    old: null,
    new: ["export function useHistory(runs, selected) {", "  return runs.find(run => run.id === selected) ?? runs[0]", "}"],
  },
  { path: "web/tests/history.test.ts", status: "modified", old: ["expect(active).toBe(first)"], new: ["expect(active).toBe(selected)"] },
  { path: "web/src/latest-run.ts", status: "deleted", old: ["export const latest = runs => runs[0]"], new: null },
];
export const read: Read = async (path) => {
  const commit = path.split("/")[3];
  const index = commits.findIndex(([sha]) => sha === commit);
  if (path.endsWith("/changes")) {
    const changed = index === 0 ? historyChanges : [files[index]];
    const stats = changed.map((file, i) => ({
      path: file.path,
      insertions: index === 0 ? [3, 3, 1, 0][i] : (file.new?.length ?? 0),
      deletions: index === 0 ? [2, 0, 1, 1][i] : (file.old?.length ?? 0),
    }));
    const total = {
      changed: changed.length,
      insertions: stats.reduce((sum, f) => sum + f.insertions, 0),
      deletions: stats.reduce((sum, f) => sum + f.deletions, 0),
    };
    return { files: changed, stats, total, truncated: false };
  }
  if (path.endsWith("/tree")) {
    return {
      paths:
        index === 0
          ? [...historyChanges.filter((f) => f.new), files[2], files[3]].map((f) => f.path)
          : files.filter((_, i) => i === index || i >= Math.max(2, index)).map((f) => f.path),
      truncated: false,
    };
  }
  const file = [...historyChanges, ...files].find((f) => path.endsWith("/files/" + f.path));
  return { path: file?.path, lines: file?.new };
};
