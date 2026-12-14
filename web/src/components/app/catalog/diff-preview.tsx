import type { FileChange } from "@/api/generated/git";
import { ready } from "@/components/work/examples";
import { ReviewDiff } from "../review-diff";

const files: FileChange[] = [
  {
    path: "web/src/run-list.tsx",
    status: "modified",
    old: ["function selectRun(runs, selected) {", "  return runs[0]", "}"],
    new: ["function selectRun(runs, selected) {", "  return selected ?? runs[0]", "}"],
  },
  {
    path: "web/src/run-list.test.tsx",
    status: "added",
    old: null,
    new: ['it("restores the selected run", () => {', "  expect(selectRun(runs, runs[1])).toBe(runs[1])", "})"],
  },
  { path: "web/src/latest.ts", status: "deleted", old: ["export const latest = runs => runs[0]"], new: null },
];
export const stats = files.map(({ path }, i) => ({ path, insertions: [1, 3, 0][i], deletions: [1, 0, 1][i] }));
export function DiffPreview({
  filePath = "",
  state = "changes",
}: {
  filePath?: string;
  state?: "changes" | "truncated" | "empty" | "loading" | "failed" | "unavailable";
}) {
  const items: FileChange[] =
    state === "empty" ? [] : state === "unavailable" ? [{ path: "assets/icon.png", old: null, new: null, status: "modified" }] : files;
  const total =
    state === "truncated"
      ? { changed: 5, insertions: 12, deletions: 6 }
      : state === "changes"
        ? { changed: 3, insertions: 4, deletions: 2 }
        : undefined;
  return (
    <div className="h-dvh bg-card">
      <ReviewDiff
        changes={{
          data: { files: items, total, truncated: state === "truncated" },
          loading: state === "loading",
          failed: state === "failed",
        }}
        filePath={filePath}
        stats={stats}
        commits={ready.commits}
      />
    </div>
  );
}
