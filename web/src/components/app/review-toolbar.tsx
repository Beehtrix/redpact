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
}: {
  base?: string | null;
  disabled: boolean;
  merging: boolean;
  chat: boolean;
  onMerge: () => void;
  onAgent: () => void;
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
        <MergeButton base={base} disabled={disabled} merging={merging} onMerge={onMerge} />
        <Button size="sm" variant="outline" className="rounded-full" aria-expanded={chat} onClick={onAgent}>
          <MousePointer2 />
          Agent
        </Button>
      </div>
    </div>
  );
}

export function MergeButton({
  base,
  disabled,
  merging,
  onMerge,
}: {
  base?: string | null;
  disabled: boolean;
  merging: boolean;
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
      {merging ? "Merging…" : "Merge"}
    </Button>
  );
}
