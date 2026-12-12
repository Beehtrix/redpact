import { useState } from "react";
import { ChevronDown, GitPullRequest, GitMerge, Search, GitPullRequestClosed, GitPullRequestDraft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { label, type Tree } from "./navigation";

const groups = {
  needs_you: "Needs review",
  blocked: "Blocked",
  in_progress: "In progress",
  unsubmitted: "Unsubmitted",
  idle: "Idle",
  done: "Completed",
} satisfies Record<Tree["group"], string>;
export function ReviewIcon({ tree }: { tree: Tree }) {
  if (tree.group === "done") {
    return <GitMerge aria-hidden="true" className="size-4 shrink-0 text-primary" />;
  }
  if (tree.group === "blocked") {
    return <GitPullRequestClosed aria-hidden="true" className="size-4 shrink-0 text-destructive" />;
  }
  if (tree.group === "needs_you") {
    return <GitPullRequest aria-hidden="true" className="size-4 shrink-0 text-success" />;
  }
  return <GitPullRequestDraft aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />;
}

export function ReviewInbox({ trees, select }: { trees: Tree[]; select: (tree: Tree) => void }) {
  const [query, setQuery] = useState("");
  const filtered = trees.filter((t) => [t.repo, label(t), t.base].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  if (!trees.length) {
    return <p className="p-6 text-muted-foreground">No worktrees</p>;
  }
  return (
    <section aria-label="Review inbox">
      <Tabs defaultValue="All" className="gap-0">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 sm:px-6">
          <TabsList aria-label="Review filter">
            <TabsTrigger value="All">All</TabsTrigger>
            <TabsTrigger value="Open">Open</TabsTrigger>
            <TabsTrigger value="Completed">Completed</TabsTrigger>
          </TabsList>
          <div className="relative">
            <Search aria-hidden="true" className="absolute top-2 left-2 size-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Filter reviews…"
              aria-label="Filter reviews"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-48 pl-8 text-[13px]"
            />
          </div>
        </div>
        {["All", "Open", "Completed"].map((filter) => {
          const items = filtered.filter((t) => filter === "All" || (filter === "Completed") === (t.group === "done"));
          return (
            <TabsContent key={filter} value={filter}>
              {!items.length && <p className="p-6 text-muted-foreground">No matching reviews</p>}
              {Object.entries(groups).map(([key, title]) => {
                const rows = items.filter((t) => t.group === key);
                if (!rows.length) {
                  return null;
                }
                return (
                  <details key={key} open className="group/section">
                    <summary className="flex cursor-pointer list-none items-center gap-2 border-b bg-background px-4 py-2 text-xs font-medium sm:px-6 [&::-webkit-details-marker]:hidden">
                      <ChevronDown className="size-3.5 -rotate-90 text-muted-foreground group-open/section:rotate-0" />
                      {title}
                      <span className="text-muted-foreground">{rows.length}</span>
                    </summary>
                    {rows.map((tree) => (
                      <button
                        type="button"
                        key={tree.checkoutId}
                        onClick={() => select(tree)}
                        className="flex w-full items-center gap-3 border-b px-4 py-3 text-left text-[13px] outline-offset-[-2px] hover:bg-accent/60 sm:px-6"
                      >
                        <ReviewIcon tree={tree} />
                        <span className="min-w-0 flex-1 truncate font-medium">{label(tree)}</span>
                        <span className="hidden truncate text-muted-foreground sm:block">{tree.repo}</span>
                        {tree.base && <code className="max-w-1/4 truncate rounded bg-muted px-1.5 py-0.5 text-xs">{tree.base}</code>}
                        {tree.report?.submittedAt && (
                          <time
                            className="hidden w-14 text-right text-xs text-muted-foreground lg:block"
                            dateTime={tree.report.submittedAt}
                          >
                            {new Date(tree.report.submittedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                          </time>
                        )}
                      </button>
                    ))}
                  </details>
                );
              })}
            </TabsContent>
          );
        })}
      </Tabs>
    </section>
  );
}
