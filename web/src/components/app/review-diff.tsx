import { InlineAlert } from "@/components/ui/alert";
// Adapted from ln-dev7/circle components/common/reviews/review-diff.tsx (MIT, licenses/circle.txt).
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Popover } from "radix-ui";
import { Check, FileCode2, GitCommitHorizontal, ListFilter, Search } from "lucide-react";
import { useMemo, useState, useRef } from "react";
import type { Changes, FileStat } from "@/api/generated/git";
import type { Commit } from "@/api/generated/report";
import { FileDiff } from "./file-diff";

export function ReviewDiff({
  changes,
  filePath,
  commits,
  stats,
  reviewed,
  onReview,
}: {
  changes: { data?: Changes | null; loading: boolean; failed?: boolean };
  filePath: string;
  commits: Commit[];
  stats: FileStat[];
  reviewed: ReadonlySet<string>;
  onReview: (path: string, checked: boolean) => void;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(filePath);

  const [hideReviewed, setHideReviewed] = useState(false);
  const [showFiles, setShowFiles] = useState(true);
  const list = useRef<HTMLDivElement>(null);
  const counts = useMemo(() => new Map(stats.map((stat) => [stat.path, stat])), [stats]);
  const files = useMemo(() => {
    const items = (changes.data?.files ?? []).filter(
      (file) => (!hideReviewed || !reviewed.has(file.path)) && file.path.toLowerCase().includes(query.trim().toLowerCase()),
    );
    const first = items.find((f) => f.path === filePath);
    return first ? [first, ...items.filter((f) => f !== first)] : items;
  }, [changes.data, filePath, query, hideReviewed, reviewed]);
  const active = files.find((file) => file.path === selected) ?? files[0];
  function jump(path: string) {
    setSelected(path);
    const node = list.current?.children[files.findIndex((file) => file.path === path)];
    const toggle = node?.querySelector<HTMLButtonElement>("button[aria-expanded]");
    if (toggle?.getAttribute("aria-expanded") === "false") {
      toggle.click();
    }
    node?.scrollIntoView?.({ block: "start" });
  }
  if (changes.failed) {
    return <InlineAlert>Couldn’t load changes.</InlineAlert>;
  }
  if (changes.loading || !changes.data?.files?.length) {
    return (
      <p className="p-4">
        {changes.loading ? "Loading changes…" : changes.data?.truncated ? "Showing part of the changes." : "No changes"}
      </p>
    );
  }
  const total = changes.data.files.length;
  const complete = changes.data.files.filter((item) => reviewed.has(item.path)).length;
  return (
    <div className="@container flex h-full flex-col overflow-hidden">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-3 py-2">
        <div className="flex items-center gap-1.5 text-xs">
          <button
            aria-pressed={showFiles}
            onClick={() => setShowFiles(!showFiles)}
            className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-medium aria-pressed:bg-accent"
          >
            <ListFilter className="size-3.5" />
            Files<span className="text-muted-foreground">{files.length}</span>
          </button>
          <Popover.Root>
            <Popover.Trigger asChild>
              <button className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-muted-foreground hover:bg-accent/50 transition-colors">
                <GitCommitHorizontal className="size-3.5" />
                Commits
                <span>{commits.length}</span>
              </button>
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content
                align="start"
                sideOffset={6}
                collisionPadding={12}
                className="z-50 w-96 max-w-[90vw] max-h-[60vh] overflow-auto rounded-lg border bg-popover text-popover-foreground shadow-md text-sm"
              >
                <div className="flex items-center justify-between px-3 py-2 border-b">
                  <span className="font-medium">All commits</span>
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <Check className="size-3.5" />
                    {commits.length} commits
                  </span>
                </div>
                {commits.map((commit) => (
                  <div key={commit.sha} className="flex items-center gap-2 px-3 py-2 border-b last:border-b-0 text-xs">
                    <span className="font-mono text-muted-foreground">{commit.sha.slice(0, 7)}</span>
                    <span className="flex-1 truncate">{commit.message}</span>
                    <span className="text-muted-foreground max-w-20 truncate">{commit.author}</span>
                  </div>
                ))}
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        </div>
        <div className="relative min-w-0 flex-1 max-w-52">
          <Search className="absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Filter files"
            placeholder="Filter files…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-7 pl-7 text-xs md:text-xs"
          />
        </div>
      </div>
      <div className="flex items-center gap-3 border-b bg-card px-4 py-1 text-xs text-muted-foreground">
        {!changes.data.truncated && <Progress aria-label="File review progress" className="max-w-20" value={(complete / total) * 100} />}
        <span>
          {complete} of {total} {changes.data.truncated ? "loaded files reviewed" : "reviewed"}
        </span>
        <Button variant="ghost" size="xs" className="ml-auto" aria-pressed={hideReviewed} onClick={() => setHideReviewed(!hideReviewed)}>
          {hideReviewed ? "Show reviewed" : "Hide reviewed"}
        </Button>
      </div>
      {changes.data.truncated && <p className="px-4 py-1 text-xs">Showing part of the changes.</p>}
      {!files.length ? (
        <p className="p-4 text-muted-foreground">No matching files</p>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden @min-[600px]:flex-row">
          {showFiles && (
            <nav
              aria-label="Changed files"
              className="flex max-h-36 shrink-0 flex-col gap-0.5 overflow-y-auto border-b p-2 @min-[600px]:max-h-none @min-[600px]:w-[28%] @min-[600px]:max-w-64 @min-[600px]:border-r @min-[600px]:border-b-0"
            >
              {files.map((file) => {
                const name = file.path.split("/").pop();
                const Icon = reviewed.has(file.path) ? Check : FileCode2;
                return (
                  <button
                    key={file.path}
                    aria-label={"Show " + file.path}
                    title={file.path}
                    aria-current={active === file || undefined}
                    onClick={() => jump(file.path)}
                    className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs transition-colors hover:bg-accent/50 aria-current:bg-accent"
                  >
                    <Icon className="size-3.5 shrink-0 text-muted-foreground" />
                    <span className="min-w-0 text-left">
                      <span className="block truncate font-medium">{name}</span>
                      <span dir="rtl" className="block truncate text-left text-xs text-muted-foreground">
                        <bdi dir="ltr">{file.path.slice(0, file.path.lastIndexOf("/") + 1)}</bdi>
                      </span>
                    </span>
                  </button>
                );
              })}
            </nav>
          )}
          <div ref={list} className="min-w-0 flex-1 space-y-4 overflow-y-auto p-3 @min-[820px]:p-5">
            {files.map((file, i) => (
              <FileDiff
                key={file.path}
                file={file}
                initial={i === 0 || (i < 10 && (file.old?.length ?? 0) + (file.new?.length ?? 0) < 500)}
                stat={counts.get(file.path)}
                reviewed={reviewed.has(file.path)}
                onReview={(checked) => onReview(file.path, checked)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
