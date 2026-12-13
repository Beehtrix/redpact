import type { Delivery, State } from "@/api/generated/evidence";
import type { View } from "@/api/generated/report";

const phases = {
  none: { label: "", mode: "idle" },
  queued: { label: "Queued", mode: "pending" },
  merging: { label: "Merging…", mode: "pending" },
  resolving: { label: "Resolving conflicts…", mode: "pending" },
  pushing: { label: "Pushing…", mode: "pending" },
  conflict: { label: "Merge conflict", mode: "retry" },
  failed: { label: "Merge failed", mode: "retry" },
  merged: { label: "Merged", mode: "settled" },
  pr_open: { label: "PR open", mode: "settled" },
} as const;

export function deliveryStatus(view: View | undefined, delivery: Delivery | undefined) {
  if (delivery?.state && delivery.state !== "none") {
    return phases[delivery.state];
  }
  switch (view?.state) {
    case "merging":
    case "merged":
    case "pr_open":
      return phases[view.state];
    case "merge_failed":
      return phases.failed;
    default:
      return phases.none;
  }
}

export function mergeBlocker(view: View | undefined, verdict: State | undefined, base: string | null, branch: string, running: boolean) {
  if (!view?.summary) {
    return "Merge and Agent need a work report.";
  }
  if (view.summary.stale) {
    return "The report is out of date.";
  }
  if (view.state === "draft") {
    return "Waiting for an updated report.";
  }
  if (!branch || !base || branch === base) {
    return "No merge target available.";
  }
  if (running) {
    return "Waiting for test results.";
  }
  if (verdict === "blocked") {
    return "Tests block this merge.";
  }
  if (verdict !== "ready" || view.facts.verdict?.state !== "ready") {
    return "A current full test run is required.";
  }
  return "";
}
