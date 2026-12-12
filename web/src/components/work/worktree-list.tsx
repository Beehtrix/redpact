import { CircleCheck, CircleHelp, CircleX, Clock3, GitBranch, Minus } from "lucide-react";
import type { Item } from "@/api/generated/checkout";
import type { State } from "@/api/generated/evidence";
import { Badge } from "@/components/ui/badge";
import { Empty, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { cn } from "@/lib/utils";

const verdicts = {
  ready: [CircleCheck, "Ready", "default"],
  blocked: [CircleX, "Blocked", "destructive"],
  stale: [Clock3, "Stale", "secondary"],
  unverified: [CircleHelp, "Unverified", "secondary"],
  none: [Minus, "No verdict", "secondary"],
} as const;

export function VerdictBadge({ state }: { state: State | null }) {
  const [Icon, label, variant] = verdicts[state ?? "none"];
  return (
    <Badge variant={variant} className={state === "ready" ? "bg-success/10 text-success" : undefined}>
      <Icon aria-hidden="true" />
      {label}
    </Badge>
  );
}

type Worktree = Pick<Item, "checkoutId" | "branch" | "verdict">;

/** Select by checkout ID, including when multiple checkouts share a branch name. */
export function WorktreeList({
  items,
  selectedId,
  onSelect,
}: {
  items: Worktree[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  if (!items.length) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>No worktrees</EmptyTitle>
        </EmptyHeader>
      </Empty>
    );
  }
  return (
    <nav aria-label="Worktrees" className="flex flex-col gap-1">
      {items.map(({ checkoutId, branch, verdict }) => (
        <button
          key={checkoutId}
          type="button"
          aria-current={selectedId === checkoutId ? "true" : undefined}
          onClick={() => onSelect(checkoutId)}
          className={cn(
            "flex min-h-10 flex-wrap items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium focus-visible:outline-2 focus-visible:outline-ring",
            selectedId === checkoutId ? "bg-accent text-accent-foreground" : "hover:bg-muted",
          )}
        >
          <GitBranch aria-hidden="true" className="size-4" />
          <span className="min-w-0 flex-1 wrap-anywhere">{branch || "Detached HEAD"}</span>
          <VerdictBadge state={verdict?.state ?? null} />
        </button>
      ))}
    </nav>
  );
}
