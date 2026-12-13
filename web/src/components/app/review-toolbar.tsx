import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { PageToolbar } from "./page-toolbar";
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
    <PageToolbar>
      <TabsList aria-label="Review">
        {["Overview", "Diff", "Tests"].map((name) => (
          <TabsTrigger key={name} value={name}>
            {name}
          </TabsTrigger>
        ))}
      </TabsList>
      <div role="group" aria-label="Worktree actions" className="ml-auto flex items-center gap-2">
        <MergeButton reason={reason} retry={retry} base={base} disabled={disabled} merging={merging} onMerge={onMerge} />
        <Button
          size="sm"
          variant="outline"
          className="rounded-full aria-expanded:border-foreground/15 aria-expanded:bg-accent aria-expanded:shadow-none"
          disabled={agentDisabled}
          title={agentDisabled ? "Agent needs a work report" : undefined}
          aria-expanded={chat}
          onClick={onAgent}
        >
          <MousePointer2 className={chat ? "fill-current" : undefined} />
          Agent
        </Button>
      </div>
    </PageToolbar>
  );
}

export function MergeButton({
  reason,
  retry = false,
  base,
  disabled,
  merging,
  onMerge,
}: {
  base?: string | null;
  disabled: boolean;
  merging: boolean;
  reason?: string;
  retry?: boolean;
  onMerge: () => void;
}) {
  const button = (
    <Button
      size="sm"
      className="rounded-full"
      aria-description={reason || undefined}
      title={reason ? undefined : base ? "Merge into " + base : "Merge"}
      disabled={disabled || merging}
      onClick={onMerge}
    >
      {merging ? "Merging…" : retry ? "Retry merge" : "Merge"}
    </Button>
  );
  if (!reason) {
    return button;
  }
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span tabIndex={0} aria-label={reason} className="inline-flex rounded-full focus-visible:outline-2 focus-visible:outline-ring">
          {button}
        </span>
      </TooltipTrigger>
      <TooltipContent side="top" sideOffset={6} className="pointer-events-none">
        {reason}
      </TooltipContent>
    </Tooltip>
  );
}
