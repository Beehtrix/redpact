import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldLabel } from "@/components/ui/field";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectGroup, SelectItem } from "@/components/ui/select";
import { ReportMarkdown } from "./report-markdown";
import { ReportDocument } from "./report-document";
import type { Read } from "./resource";
import type { View } from "@/api/generated/report";
import type { State } from "@/api/generated/evidence";
import { ArrowLeft, ArrowUpRight, MessagesSquare, FileCode2, FlaskConical, GitBranch } from "lucide-react";
import { VerdictBadge } from "@/components/work/worktree-list";
import { CommitHistory } from "@/components/work/commit-history";
import { type Tree, label } from "./navigation";

type ReportView = Pick<View, "summary" | "version"> &
  Partial<Pick<View, "state" | "versions" | "changeRequests">> & { facts: Pick<View["facts"], "files" | "commits"> };

export function ReviewOverview({
  read,
  onRequestChanges,
  onVersionChange,
  selectedVersion,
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
  read?: Read;
  selectedVersion?: number;
  onVersionChange?: (version: number) => void;
  onRequestChanges?: (body: string) => Promise<void>;
  tree: Tree;
  view?: ReportView | null;
  title: string;
  base: string;
  status?: State | null;
  tests: number;
  open: (name: "Tests" | "Chat" | "Diff", file?: string) => void;
  loading: boolean;
  failed?: boolean;
}) {
  const [version, setVersion] = useState(selectedVersion);
  const older = view?.versions?.find((item) => item.version === version && item.version < view.version);
  const author = view?.facts.commits?.[0]?.author;
  return (
    <section aria-label="Work report" className="mx-auto max-w-6xl px-5 py-6 @min-[720px]:px-10 @min-[720px]:py-9">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        {status !== undefined && <VerdictBadge state={status} />}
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
      {!!view?.summary && !!view.versions && view.versions.length > 1 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Select
            value={String(older?.version ?? view.version)}
            onValueChange={(v) => {
              setVersion(Number(v));
              onVersionChange?.(Number(v));
            }}
          >
            <SelectTrigger aria-label="Report version">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {view.versions.toReversed().map((item) => (
                  <SelectItem key={item.version} value={String(item.version)}>
                    v{item.version} · {new Date(item.submittedAt).toLocaleDateString("en-US")}
                    {item.version === view.version ? " (latest)" : ""}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          {older && <span className="text-xs text-muted-foreground">Earlier summary · Status and files reflect the current worktree.</span>}
        </div>
      )}
      <div className="mt-6 grid gap-8 border-t pt-6 @min-[630px]:grid-cols-[minmax(0,1fr)_minmax(190px,27%)]">
        <div className="min-w-0">
          <div className="text-[15px] leading-6">
            {older ? (
              <p className="whitespace-pre-wrap wrap-anywhere">{older.summary || "This summary wasn’t recorded."}</p>
            ) : view?.summary ? (
              <Report view={view} hasTitle={!!title} tree={tree} read={read} open={open} />
            ) : failed ? (
              "Couldn’t load the report."
            ) : loading ? (
              "Loading report…"
            ) : (
              "No report yet"
            )}
          </div>

          {view?.summary && !older && (
            <div className="mt-5 flex flex-wrap gap-2">
              <Button variant="ghost" size="sm" onClick={() => open("Chat")}>
                <MessagesSquare className="size-4" />
                Ask about this report
              </Button>
              {onRequestChanges && view.state === "review" && !view.summary.stale && (
                <RequestChanges key={view.version} submit={onRequestChanges} />
              )}
            </div>
          )}
          <section className="mt-7 flex flex-col gap-4 border-t pt-5 text-sm">
            <h2 className="font-medium">Activity</h2>
            {view?.changeRequests?.toReversed().map((req) => (
              <div key={req.id} className="flex flex-col gap-1 border-l-2 pl-3">
                <span className="text-xs font-medium text-muted-foreground">
                  {req.open ? "Changes requested" : req.answeredBy ? "Answered in v" + req.answeredBy : "Closed"}
                  {req.version ? " · v" + req.version : ""}
                </span>
                <p className="whitespace-pre-wrap wrap-anywhere">{req.body}</p>
              </div>
            ))}
            <CommitHistory commits={view?.facts.commits ?? []} />
          </section>
        </div>
        <aside className="flex min-w-0 flex-col gap-6 @min-[630px]:border-l @min-[630px]:pl-5">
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
// Use the shortest unique suffix, so index files remain distinguishable in a narrow pane.
function fileLabels(files: Tree["files"]) {
  const counts = new Map<string, number>();
  const paths = files?.map(({ path }) => path.split("/")) ?? [];
  for (const parts of paths) {
    for (let n = 1; n <= parts.length; n++) {
      const suffix = parts.slice(-n).join("/");
      counts.set(suffix, (counts.get(suffix) ?? 0) + 1);
    }
  }
  return paths.map((parts) => {
    let n = 1;
    while (n < parts.length && counts.get(parts.slice(-n).join("/")) !== 1) {
      n++;
    }
    return parts.slice(-n).join("/");
  });
}
function FilesPanel({ tree, count, open }: { tree: Tree; count?: number; open: (name: "Diff", file?: string) => void }) {
  const labels = fileLabels(tree.files);
  return (
    <section>
      <h2 className="mb-2 font-medium">Files changed</h2>
      {!!tree.files?.length && count !== undefined && <span className="sr-only">{count} files</span>}
      {tree.files?.map((file, i) => (
        <button
          key={file.path}
          title={file.path}
          onClick={() => open("Diff", file.path)}
          className="flex w-full items-center gap-1.5 rounded-md py-1.5 text-xs hover:bg-accent"
        >
          <FileCode2 className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="min-w-0 flex-1 text-left wrap-anywhere">{labels[i]}</span>
          <span className="text-success">+{file.insertions}</span>
          <span className="text-destructive">−{file.deletions}</span>
        </button>
      ))}
      {!tree.files?.length && count === 0 ? (
        <p className="text-xs text-muted-foreground">No changes</p>
      ) : (
        <button onClick={() => open("Diff")} className="mt-2 text-xs text-muted-foreground hover:text-foreground hover:underline">
          {!tree.files?.length && count ? "View changes (" + count + ")" : "View changes"}
        </button>
      )}
    </section>
  );
}
function Report({
  view,
  hasTitle,
  tree,
  read,
  open,
}: {
  view: ReportView;
  hasTitle: boolean;
  tree: Tree;
  read?: Read;
  open: (name: "Diff", path: string) => void;
}) {
  const { summary, version } = view;
  if (!summary) {
    return null;
  }
  return (
    <article className="flex flex-col gap-4">
      <div className="text-sm text-muted-foreground">
        <h2 className="font-medium">Work report · v{version}</h2>
      </div>
      {summary.stale && <p>The code changed after this report.</p>}
      {summary.format === "html" ? (
        <ReportDocument text={summary.text} version={version} state={view.state} facts={view.facts} tree={tree} read={read} open={open} />
      ) : summary.format === "markdown" ? (
        <ReportMarkdown text={hasTitle ? summary.text.trim().split("\n").slice(1).join("\n") : summary.text} />
      ) : (
        <div className="flex flex-col max-w-prose gap-3 leading-6 wrap-anywhere whitespace-pre-wrap">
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

function RequestChanges({ submit }: { submit: (body: string) => Promise<void> }) {
  const [draft, setDraft] = useState("");
  const [state, setState] = useState<"idle" | "open" | "sending" | "sent" | "failed">("idle");
  if (state === "idle" || state === "sent") {
    return (
      <>
        {state === "sent" && (
          <span role="status" className="self-center text-xs">
            Request sent
          </span>
        )}
        <Button size="sm" variant="outline" onClick={() => setState("open")}>
          Request changes
        </Button>
      </>
    );
  }
  const pending = state === "sending";
  async function send() {
    if (!draft.trim() || pending) {
      return;
    }
    setState("sending");
    try {
      await submit(draft.trim());
      setState("sent");
      setDraft("");
    } catch {
      setState("failed");
    }
  }
  return (
    <form
      className="flex w-full flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        void send();
      }}
    >
      <Field>
        <FieldLabel htmlFor="changes-request">What needs to change?</FieldLabel>
        <Textarea id="changes-request" value={draft} disabled={pending} onChange={(e) => setDraft(e.currentTarget.value)} />
      </Field>
      {state === "failed" && (
        <p role="alert" className="text-sm text-destructive">
          Couldn’t send the request.
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" size="sm" variant="ghost" disabled={pending} onClick={() => setState("idle")}>
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={pending || !draft.trim()}>
          {pending ? "Sending…" : "Send request"}
        </Button>
      </div>
    </form>
  );
}
