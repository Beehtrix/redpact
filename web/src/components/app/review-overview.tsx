import type { View } from "@/api/generated/report";
import type { State } from "@/api/generated/evidence";
import { ArrowLeft, ArrowRight, Bot, FileCode2, FlaskConical } from "lucide-react";
import { VerdictBadge } from "@/components/work/worktree-list";
import { CommitHistory } from "@/components/work/commit-history";
import { type Tree, label } from "./navigation";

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
  view?: View | null;
  title: string;
  base: string;
  status: State | null;
  tests: number;
  open: (name: "Tests" | "Chat" | "Agents" | "Diff", file?: string) => void;
  loading: boolean;
  failed?: boolean;
}) {
  const author = view?.facts.commits?.[0]?.author;
  return (
    <div className="mx-auto grid max-w-[1260px] grid-cols-1 gap-7 px-5 pt-7 pb-12 @min-[640px]:grid-cols-[minmax(0,1fr)_26%] @min-[640px]:gap-[5%] @min-[640px]:px-[6%]">
      <div className="min-w-0">
        <div className="px-2">
          <h1 className="text-2xl leading-tight font-semibold tracking-tight wrap-anywhere">{title || tree.title || label(tree)}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            {author && (
              <>
                <span className="grid size-4 place-items-center rounded-full bg-success text-[10px] text-white">{author[0]}</span>
                <span className="text-foreground">{author}</span>·
              </>
            )}
            {base && (
              <>
                <span className="sr-only">Base branch</span>
                <code>{base}</code>
                <ArrowLeft className="size-3" />
              </>
            )}
            <code className="truncate">{label(tree)}</code>
          </div>
        </div>
        <button
          className="my-5 flex w-full items-center gap-2 rounded-xl border px-3 py-2.5 text-[13px] text-muted-foreground hover:bg-accent"
          onClick={() => open("Tests")}
        >
          <FlaskConical className="size-4" />
          {tests} {tests === 1 ? "test" : "tests"}
          <span className="ml-auto">View tests</span>
          <ArrowRight className="size-3.5" />
        </button>
        <div className="px-2 text-[15px] leading-6">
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
        <section className="mt-8 space-y-4 px-2 text-[13px] text-muted-foreground">
          <h2 className="font-medium">Activity</h2>
          <CommitHistory commits={view?.facts.commits ?? []} />
        </section>
        <button
          onClick={() => open("Chat")}
          className="mt-5 flex w-full items-center gap-2 rounded-xl border bg-card px-4 py-3 text-[15px] text-muted-foreground shadow-xs hover:border-ring"
        >
          <Bot className="size-4" />
          Ask a question…
          <ArrowRight className="ml-auto size-4" />
        </button>
      </div>
      <aside className="min-w-0 space-y-7 pt-1 text-[13px]">
        <div>
          <h2 className="mb-3 font-medium text-muted-foreground">Status</h2>
          <VerdictBadge state={status} />
        </div>
        <div>
          <h2 className="mb-2 font-medium text-muted-foreground">Review</h2>
          <button onClick={() => open("Agents")} className="flex items-center gap-2 py-1 hover:underline">
            <Bot className="size-4" />
            Agents
          </button>
          <button onClick={() => open("Diff")} className="flex items-center gap-2 py-1 hover:underline">
            <FileCode2 className="size-4" />
            View changes
          </button>
        </div>
        <FilesPanel tree={tree} count={view?.facts.files.changed} open={open} />
      </aside>
    </div>
  );
}
function FilesPanel({ tree, count, open }: { tree: Tree; count?: number; open: (name: "Diff", file?: string) => void }) {
  return (
    <section>
      <h2 className="mb-2 font-medium text-muted-foreground">Files changed</h2>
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
    </section>
  );
}
function Report({ view, hasTitle }: { view: View; hasTitle: boolean }) {
  const { summary, version } = view;
  if (!summary) {
    return null;
  }
  return (
    <article className="space-y-4">
      <div className="sr-only">
        <h2 className="mr-auto font-semibold">Work report · v{version}</h2>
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
