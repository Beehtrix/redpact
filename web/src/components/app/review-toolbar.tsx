import { MousePointer2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
export function ReviewToolbar({
  base,
  disabled,
  merging,
  chat,
  onMerge,
  onAgent,
  agentDisabled = false,
  retry = false,
  reason,
}: {
  base?: string | null;
  disabled: boolean;
  merging: boolean;
  chat: boolean;
  retry?: boolean;
  onMerge: () => void;
  onAgent: () => void;
  agentDisabled?: boolean;
  reason?: string;
}) {
  return (
    <div className="flex min-h-11 shrink-0 flex-wrap items-center justify-between gap-2 px-3 py-1.5">
      <TabsList aria-label="Review">
        {["Report", "Diff", "Tests"].map((name) => (
          <TabsTrigger key={name} value={name}>
            {name}
          </TabsTrigger>
        ))}
      </TabsList>
      <div role="group" aria-label="Worktree actions" className="ml-auto flex items-center gap-2">
        <MergeButton retry={retry} base={base} disabled={disabled} merging={merging} onMerge={onMerge} />
        <Button
          size="sm"
          variant="outline"
          className="rounded-full"
          disabled={agentDisabled}
          title={agentDisabled ? "Agent needs a work report" : undefined}
          aria-expanded={chat}
          onClick={onAgent}
        >
          <MousePointer2 />
          Agent
        </Button>
      </div>
      {reason && <p className="basis-full text-xs text-muted-foreground">{reason}</p>}
    </div>
  );
}

export function MergeButton({
  retry = false,
  base,
  disabled,
  merging,
  onMerge,
}: {
  base?: string | null;
  disabled: boolean;
  merging: boolean;
  retry?: boolean;
  onMerge: () => void;
}) {
  return (
    <Button
      size="sm"
      className="rounded-full"
      title={base ? "Merge into " + base : "Merge"}
      disabled={disabled || merging}
      onClick={onMerge}
    >
      {merging ? "Merging…" : retry ? "Retry merge" : "Merge"}
    </Button>
  );
}
