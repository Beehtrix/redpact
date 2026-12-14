import type { DiffStat } from "@/api/generated/git";

export function LineCounts({ stat }: { stat: Pick<DiffStat, "insertions" | "deletions"> }) {
  if (!stat.insertions && !stat.deletions) {
    return null;
  }
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs tabular-nums">
      {stat.insertions > 0 && <span className="text-success">+{stat.insertions}</span>}
      {stat.deletions > 0 && <span className="text-destructive">−{stat.deletions}</span>}
    </span>
  );
}
