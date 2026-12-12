import type { View } from "@/api/generated/report";
import type { State } from "@/api/generated/evidence";
import { ArrowLeft, ArrowUpRight, MessagesSquare, FileCode2, FlaskConical, GitBranch } from "lucide-react";
import { VerdictBadge } from "@/components/work/worktree-list";
import { CommitHistory } from "@/components/work/commit-history";
import { type Tree, label } from "./navigation";

type ReportView = Pick<View, "summary" | "version"> & { facts: Pick<View["facts"], "files" | "commits"> };

export function ReviewOverview({
  tree,
  view,
  title,
  base,
  status,
  tests,
  open,
  loading,
  failed,
}: {
  tree: Tree;
  view?: ReportView | null;
  title: string;
  base: string;
  status: State | null;
  tests: number;
  open: (name: "Tests" | "Chat" | "Diff", file?: string) => void;
  loading: boolean;
  failed?: boolean;
}) {
  const author = view?.facts.commits?.[0]?.author;
  return (
    <section aria-label="Work report" className="mx-auto max-w-6xl px-5 py-6 @min-[720px]:px-10 @min-[720px]:py-9">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <VerdictBadge state={status} />
        {author && <span>{author}</span>}
        {tree.report?.submittedAt && (
          <time dateTime={tree.report.submittedAt}>
            {new Date(tree.report.submittedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
          </time>
        )}
      </div>
      <h1 className="mt-3 text-2xl leading-tight font-semibold tracking-tight wrap-anywhere">{title || tree.title || label(tree)}</h1>
      <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
        <GitBranch className="size-3.5 shrink-0" />
        {base && (
          <>
            <span className="sr-only">Base branch</span>
            <code className="truncate">{base}</code>
            <ArrowLeft className="size-3 shrink-0" />
          </>
        )}
        <code className="truncate">{label(tree)}</code>
      </div>
      <div className="mt-6 grid gap-8 border-t pt-6 @min-[630px]:grid-cols-[minmax(0,1fr)_minmax(190px,27%)]">
        <div className="min-w-0">
          <div className="text-[15px] leading-6">
            {view?.summary ? (
              <Report view={view} hasTitle={!!title} />
            ) : failed ? (
              "Couldn’t load the report."
            ) : loading ? (
              "Loading report…"
            ) : (
              "No report yet"
            )}
          </div>

          <button
            onClick={() => open("Chat")}
            className="mt-5 inline-flex items-center gap-2 rounded-md py-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <MessagesSquare className="size-4" />
            Ask about this report
          </button>
          <section className="mt-7 space-y-4 border-t pt-5 text-sm">
            <h2 className="font-medium">Activity</h2>
            <CommitHistory commits={view?.facts.commits ?? []} />
          </section>
        </div>
        <aside className="min-w-0 space-y-6 @min-[630px]:border-l @min-[630px]:pl-5">
          <button
            onClick={() => open("Tests")}
            className="flex w-full items-center gap-2 rounded-md text-sm font-medium hover:text-primary"
          >
            <FlaskConical className="size-4 text-muted-foreground" />
            View tests<span className="ml-auto tabular-nums text-muted-foreground">{tests}</span>
            <ArrowUpRight className="size-3.5 text-muted-foreground" />
          </button>
          <FilesPanel tree={tree} count={view?.facts.files.changed} open={open} />
        </aside>
      </div>
    </section>
  );
}
function FilesPanel({ tree, count, open }: { tree: Tree; count?: number; open: (name: "Diff", file?: string) => void }) {
  return (
    <section>
      <h2 className="mb-2 font-medium">Files changed</h2>
      {!!tree.files?.length && count !== undefined && <span className="sr-only">{count} files</span>}
      {tree.files?.map((file) => (
        <button
          key={file.path}
          title={file.path}
          onClick={() => open("Diff", file.path)}
          className="flex w-full items-center gap-1.5 rounded-md py-1.5 text-xs hover:bg-accent"
        >
          <FileCode2 className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="flex-1 truncate text-left">{file.path.split("/").pop()}</span>
          <span className="text-success">+{file.insertions}</span>
          <span className="text-destructive">−{file.deletions}</span>
        </button>
      ))}
      {!tree.files?.length && (
        <button className="hover:underline" onClick={() => open("Diff")}>
          {count ?? 0} files
        </button>
      )}
      <button onClick={() => open("Diff")} className="mt-2 text-xs text-muted-foreground hover:text-foreground hover:underline">
        View changes
      </button>
    </section>
  );
}
function Report({ view, hasTitle }: { view: ReportView; hasTitle: boolean }) {
  const { summary, version } = view;
  if (!summary) {
    return null;
  }
  return (
    <article className="space-y-4">
      <div className="text-sm text-muted-foreground">
        <h2 className="font-medium">Work report · v{version}</h2>
      </div>
      {summary.stale && <p>The code changed after this report.</p>}
      {summary.format === "html" ? (
        <iframe
          title="Work report"
          sandbox=""
          className="h-[65dvh] w-full bg-white"
          srcDoc={
            `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">` +
            summary.text
          }
        />
      ) : (
        <div className="max-w-prose space-y-3 leading-6 wrap-anywhere whitespace-pre-wrap">
          {(hasTitle ? summary.text.trim().split("\n").slice(1).join("\n") : summary.text)
            .trim()
            .split(/\n\n+/)
            .map((part, index) => (
              <p key={index}>{part}</p>
            ))}
        </div>
      )}
    </article>
  );
}
