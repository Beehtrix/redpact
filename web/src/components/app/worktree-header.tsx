// Adapted from ln-dev7/circle (MIT, licenses/circle.txt).
import { ChevronRight, Ellipsis, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MenuToggle } from "./app-sidebar";
import { ReviewIcon } from "./reviews";
import { label, type Tree } from "./navigation";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
export function WorktreeHeader({
  tree,
  files,
  busy,
  running,
  status,
  canRemove,
  runAll,
  onHistory,
  onReveal,
  onCopy,
  onRemove,
}: {
  tree: Tree;
  files?: { insertions: number; deletions: number };
  busy: boolean;
  running: boolean;
  status?: string;
  canRemove: boolean;
  runAll: () => void;
  onHistory: () => void;
  onReveal: () => void;
  onCopy: (value: string, notice: string) => void;
  onRemove: () => void;
}) {
  return (
    <header aria-label="Worktree" className="flex h-11 shrink-0 items-center gap-2 border-b px-3 text-[13px]">
      <MenuToggle />
      <span className="hidden max-w-36 truncate text-muted-foreground sm:block">{tree.repo}</span>
      <ChevronRight className="hidden size-3 shrink-0 text-muted-foreground sm:block" />
      <ReviewIcon tree={tree} />
      <span className="truncate font-medium">{tree.title || label(tree)}</span>
      {files && (
        <span className="hidden shrink-0 gap-1.5 text-xs sm:flex">
          <span className="text-success">+{files.insertions}</span>
          <span className="text-destructive">−{files.deletions}</span>
        </span>
      )}
      {status && (
        <span role="status" className="ml-auto shrink-0 text-xs text-muted-foreground">
          {status}
        </span>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button disabled={busy} variant="ghost" size="icon-sm" aria-label="More actions">
            <Ellipsis />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem disabled={running} onSelect={runAll}>
            <Play />
            Run all tests
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={onHistory}>View run history</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            disabled={!tree.path}
            onSelect={() => {
              window.location.href = "vscode://file" + tree.path.split("/").map(encodeURIComponent).join("/");
            }}
          >
            Open in editor
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => onReveal()}>Open in Finder</DropdownMenuItem>
          <DropdownMenuItem disabled={!tree.branch} onSelect={() => onCopy(tree.branch, "Branch name copied.")}>
            Copy branch name
          </DropdownMenuItem>
          <DropdownMenuItem disabled={!tree.path} onSelect={() => onCopy(tree.path, "Worktree path copied.")}>
            Copy worktree path
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" disabled={!canRemove} onSelect={onRemove}>
            Remove from Redpact
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
