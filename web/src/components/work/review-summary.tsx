import { ArrowRight, GitBranch, GitMerge } from "lucide-react";
import type { Reason, ReportState } from "@/api/generated/evidence";
import type { View } from "@/api/generated/report";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { VerdictBadge } from "./worktree-list";

const states: Record<ReportState, string> = {
  draft: "Draft",
  review: "In review",
  merging: "Merging",
  merged: "Merged",
  merge_failed: "Merge failed",
  pr_open: "Pull request open",
};
const reasons: Record<Reason, string> = {
  new_failures: "New failures",
  conflict: "Merge conflict",
  base_moved: "Base branch changed",
  source_changed: "Source changed",
  not_run: "Incomplete tests",
  not_compared: "Base comparison unavailable",
  flaky: "Flaky tests",
  partial: "Partial run",
};

export type Review = Pick<View, "checkoutId" | "state" | "version"> & {
  facts: Pick<View["facts"], "branch" | "base" | "files" | "verdict">;
};

/** The caller owns merge eligibility. A click requests the merge directly. */
export function ReviewSummary({ report, onMerge }: { report: Review; onMerge?: (checkoutId: string) => void }) {
  const {
    facts: { branch, base, files, verdict },
    state,
    version,
    checkoutId,
  } = report;
  return (
    <section aria-label="Work report" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <GitBranch className="size-4" aria-hidden="true" />
        <span className="wrap-anywhere">{branch || "Detached HEAD"}</span>
        {base && (
          <>
            <ArrowRight aria-label="into" className="size-4" />
            <span className="wrap-anywhere">{base}</span>
          </>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-semibold tracking-tight">{states[state]}</h2>
            <VerdictBadge state={verdict?.state ?? null} />
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground tabular-nums">
            {version > 0 && <span>Report v{version}</span>}
            <span>
              {files.changed} {files.changed === 1 ? "file" : "files"}
            </span>
            <span className="text-accent-foreground">+{files.insertions}</span>
            <span className="text-destructive">−{files.deletions}</span>
          </div>
        </div>
        {state === "merging" ? (
          <Spinner aria-label="Merge in progress" />
        ) : (
          onMerge &&
          state === "review" && (
            <Button onClick={() => onMerge(checkoutId)}>
              <GitMerge data-icon="inline-start" aria-hidden="true" />
              Merge
            </Button>
          )
        )}
      </div>
      {!!verdict?.reasons?.length && <p className="text-sm font-medium">{verdict.reasons.map((reason) => reasons[reason]).join(" · ")}</p>}
    </section>
  );
}
