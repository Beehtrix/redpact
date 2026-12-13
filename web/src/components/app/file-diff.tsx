import { useMemo, useState } from "react";
import { diffArrays } from "diff";
import { ChevronRight, FileCode2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import type { FileStat, FileChange } from "@/api/generated/git";
import { Button } from "@/components/ui/button";

function compare(file: FileChange) {
  if ((!file.old && file.status !== "added") || (!file.new && file.status !== "deleted")) {
    return null;
  }
  const old = file.old ?? [],
    next = file.new ?? [];
  // Bound synchronous work on large generated files.
  if (old.length + next.length > 30000) {
    return null;
  }
  let before = 1,
    after = 1;
  return diffArrays(old, next, { maxEditLength: 1500 })?.map((chunk) => {
    const result = { ...chunk, before, after };
    if (!chunk.added) {
      before += chunk.count;
    }
    if (!chunk.removed) {
      after += chunk.count;
    }
    return result;
  });
}

// File header and review control adapted from Circle's DiffView (MIT, licenses/circle.txt).
export function FileDiff({
  file,
  initial,
  wrap = false,
  stat,
  reviewed,
  onReview,
}: {
  file: FileChange;
  initial: boolean;
  wrap?: boolean;
  stat?: FileStat;
  reviewed?: boolean;
  onReview?: (checked: boolean) => void;
}) {
  const [open, setOpen] = useState(initial);
  const [full, setFull] = useState(false);
  const chunks = useMemo(() => (open ? compare(file) : null), [open, file]);

  return (
    <section className="@container overflow-hidden rounded-lg border bg-card">
      <div className="flex flex-wrap items-center gap-2 bg-background px-3 py-2">
        <button
          type="button"
          className="flex min-w-0 flex-1 items-center gap-2 text-left text-xs font-medium"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <ChevronRight className={open ? "size-3.5 shrink-0 rotate-90" : "size-3.5 shrink-0"} />
          <FileCode2 className="size-4 shrink-0 text-muted-foreground" />
          <span className="truncate" title={file.path}>
            {file.path}
          </span>
        </button>
        {stat && (
          <span className="inline-flex items-center gap-1 text-xs font-medium">
            <span className="text-success">+{stat.insertions}</span>
            {stat.deletions > 0 && <span className="text-destructive">−{stat.deletions}</span>}
          </span>
        )}
        {onReview && (
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-muted-foreground">
            <Checkbox
              className="size-3.5"
              aria-label={"Reviewed " + file.path}
              checked={reviewed}
              onCheckedChange={(value) => onReview(value === true)}
            />
            <span className="hidden @min-[400px]:inline">Reviewed</span>
          </label>
        )}
        {chunks?.some((c) => !c.added && !c.removed && c.count > 6) && (
          <Button size="xs" variant="ghost" onClick={() => setFull(!full)}>
            {full ? "Hide context" : "Show full file"}
          </Button>
        )}
      </div>
      {open &&
        (!chunks ? (
          <p className="border-t p-3 text-muted-foreground">Preview unavailable for binary or large changes.</p>
        ) : (
          <div className={`border-t font-mono text-xs leading-5 ${wrap ? "" : "overflow-x-auto"}`}>
            <div className={wrap ? "[&_span]:shrink-0" : "min-w-max"}>
              {chunks.map((chunk) => {
                const Tag = chunk.added ? "ins" : chunk.removed ? "del" : "div";
                const skip = !full && !chunk.added && !chunk.removed && chunk.count > 6;
                const lines = skip ? [0, 1, 2, -1, chunk.count - 3, chunk.count - 2, chunk.count - 1] : chunk.value.map((_, i) => i);
                return (
                  <Tag
                    key={chunk.before + chunk.after}
                    className={"block no-underline " + (chunk.added ? "bg-success/10" : chunk.removed ? "bg-danger-surface" : "")}
                  >
                    {lines.map((i) =>
                      i === -1 ? (
                        <button
                          key={i}
                          className="block w-full bg-muted px-4 text-left text-muted-foreground hover:text-foreground"
                          onClick={() => setFull(true)}
                        >
                          Show {chunk.count - 6} unchanged lines
                        </button>
                      ) : (
                        <div key={i} className="flex">
                          <span
                            aria-hidden="true"
                            className="w-10 border-r border-border/40 pr-2 text-right text-muted-foreground select-none"
                          >
                            {chunk.added ? "" : chunk.before + i}
                          </span>
                          <span
                            aria-hidden="true"
                            className="w-10 border-r border-border/40 pr-2 text-right text-muted-foreground select-none"
                          >
                            {chunk.removed ? "" : chunk.after + i}
                          </span>
                          <span className="w-6 pl-2 select-none">{chunk.added ? "+" : chunk.removed ? "−" : " "}</span>
                          <code className={wrap ? "min-w-0 pr-2 whitespace-pre-wrap wrap-anywhere" : "pr-5 whitespace-pre"}>
                            {chunk.value[i]}
                          </code>
                        </div>
                      ),
                    )}
                  </Tag>
                );
              })}
            </div>
          </div>
        ))}
    </section>
  );
}
