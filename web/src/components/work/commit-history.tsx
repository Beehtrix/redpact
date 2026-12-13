import { GitCommitHorizontal } from "lucide-react";
import type { Commit } from "@/api/generated/report";
import { Empty, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { VerdictBadge } from "./worktree-list";

/** A report's ordered commits. Missing per-commit verdicts stay unlabeled. */
export function CommitHistory({ commits }: { commits: Commit[] }) {
  if (!commits.length) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>No commits yet</EmptyTitle>
        </EmptyHeader>
      </Empty>
    );
  }
  return (
    <ol aria-label="Commit history">
      {commits.map((commit) => (
        <li key={commit.sha} className="group relative flex items-start gap-3 pb-5 last:pb-0">
          <div className="absolute inset-y-0 left-3 w-px bg-border group-last:hidden" />
          <GitCommitHorizontal aria-hidden="true" className="relative size-6 shrink-0 rounded-full bg-background text-muted-foreground" />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium wrap-anywhere">{commit.message}</span>
              {commit.verdict && <VerdictBadge state={commit.verdict} />}
            </div>
            <span className="text-sm wrap-anywhere text-muted-foreground">
              <code>{commit.sha.slice(0, 7)}</code> · {commit.author}
            </span>
          </div>
        </li>
      ))}
    </ol>
  );
}
