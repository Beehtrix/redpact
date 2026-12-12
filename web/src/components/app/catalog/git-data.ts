import type { Graph, FileChange } from "@/api/generated/git";
import type { Read } from "../resource";

const commits = [
  ["9dbea37", "839d451", "Restore the selected run after refresh", "Alex Kim"],
  ["1b54f37", "839d451", "Isolate the worktree cache", "Sam Lee"],
  ["839d451", "150a58b", "Group recent runs by branch", "Alex Kim"],
  ["150a58b", "", "Add a test history view", "Jamie Park"],
];
export const graph: Graph = {
  repo: "redpact",
  repoId: "demo",
  base: "main",
  truncated: false,
  commits: commits.map(([sha, parent, message, author], index) => ({
    sha,
    parents: parent ? [parent] : [],
    message,
    author,
    at: "2026-12-" + (13 - index) + "T09:00:00Z",
    verdict: null,
  })),
  branches: ["feat/run-history", "fix/cache", "main"].map((name, i) => ({ name, sha: commits[i][0], checkoutId: null, remote: false })),
};
const files: FileChange[] = commits.map(([, parent, message], i) => ({
  path: ["web/src/history.ts", "web/src/cache.ts", "web/src/runs.ts", "README.md"][i],
  status: parent ? "modified" : "added",
  old: parent ? ["export const enabled = false"] : null,
  new: parent ? ["// " + message, "export const enabled = true"] : ["# Test history"],
}));
export const read: Read = async (path) => {
  const commit = path.split("/")[3];
  const index = commits.findIndex(([sha]) => sha === commit);
  if (path.endsWith("/changes")) {
    return { files: [files[index]], truncated: false };
  }
  if (path.endsWith("/tree")) {
    return { paths: files.filter((_, i) => i === index || i >= Math.max(2, index)).map((f) => f.path), truncated: false };
  }
  const file = files.find((f) => path.endsWith("/files/" + f.path));
  return { path: file?.path, lines: file?.new };
};
