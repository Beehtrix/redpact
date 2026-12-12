import { useState, useEffect } from "react";
import {
  GitBranch,
  Ellipsis,
  Play,
  ArrowRight,
  ChevronRight,
  GitPullRequest,
  Files,
  GitCommitHorizontal,
  FileText,
  FlaskConical,
  Bot,
} from "lucide-react";
import type { View } from "@/api/generated/report";
import type { Listing } from "@/api/generated/config";
import type { Changes } from "@/api/generated/git";
import type { AgentRecord, Checkout, Run } from "@/api/generated/evidence";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileDiff } from "./file-diff";
import { CommitHistory } from "@/components/work/commit-history";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { AgentRuns } from "@/components/work/agent-runs";
import { VerdictBadge } from "@/components/work/worktree-list";
import { TestResults } from "@/components/work/test-results";
import { label, type Tree } from "./navigation";
import { MenuToggle } from "./app-sidebar";
import { ChatPanel } from "./chat-panel";
import { useResource, type Read, type Write } from "./resource";

export function Worktree({ tree, read, write, onRemoved }: { tree: Tree; read: Read; write: Write; onRemoved: () => void }) {
  const [tab, setTab] = useState("Report");
  const [chat, setChat] = useState(false);
  const [started, setStarted] = useState<string[]>([]);
  const [history, setHistory] = useState(false);
  const [revision, setRevision] = useState(0);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [merging, setMerging] = useState(false);
  const path = "checkouts/" + encodeURIComponent(tree.checkoutId);
  const report = useResource<View>(read, tree.report ? "reports/" + encodeURIComponent(tree.report.id) : "", 0);
  const view = report.data;
  const checkout = useResource<Checkout>(read, path, 0);
  const commands = useResource<Listing>(read, "repos/" + encodeURIComponent(tree.repoId) + "/tests", 0);
  const changes = useResource<Changes>(read, tab === "Diff" ? path + "/changes" : "", 0);
  const agents = useResource<AgentRecord[]>(
    read,
    tab === "Agents" ? "agents?checkout=" + encodeURIComponent(tree.checkoutId) : "",
    revision,
  );
  const ids = [
    ...new Set(
      [...started, tree.run?.id, checkout.data?.lastRunId, checkout.data?.lastFullRunId, view?.facts.runId].filter(
        (id): id is string => !!id,
      ),
    ),
  ];
  const [picked, setPicked] = useState("");
  const current = picked || ids[0];
  const latest = useResource<Run>(read, ids[0] ? "runs/" + encodeURIComponent(ids[0]) : "", revision);
  const past = useResource<Run>(read, current && current !== ids[0] ? "runs/" + encodeURIComponent(current) : "", 0);
  const run = current === ids[0] ? latest : past;
  const verdict = started.length ? latest.data?.verdict : tree.verdict;
  const running = latest.data?.status === "running" || latest.data?.status === "queued";
  useEffect(() => {
    if (!running) {
      return;
    }
    const timer = setInterval(() => setRevision((n) => n + 1), 2000);
    return () => clearInterval(timer);
  }, [running]);
  async function act(action: () => Promise<unknown>, success: string) {
    setBusy(true);
    setNotice("");
    try {
      await action();
      setNotice(success);
    } catch {
      setNotice("Couldn’t complete the action. Check the worktree and try again.");
    } finally {
      setBusy(false);
    }
  }
  const base = view?.facts.base ?? tree.base;
  const ready =
    view?.state === "review" &&
    view.summary &&
    !view.summary.stale &&
    (started.length ? latest.data?.status === "finished" : view.facts.verdict?.state === "ready") &&
    verdict?.state === "ready" &&
    base &&
    !merging &&
    !running &&
    !latest.loading &&
    !checkout.loading;
  const tests = commands.data?.tests ?? [];
  const title =
    view?.summary && view.summary.format !== "html"
      ? view.summary.text
          .trim()
          .split("\n")[0]
          .replace(/^#+\s+/, "")
      : "";
  const hasTitle = !!title && title.length <= 110;
  const counts: Record<string, number | undefined> = {
    Diff: view?.facts.files.changed ?? changes.data?.files?.length,
    Tests: run.data?.tests?.length ?? tests.length,
  };
  return (
    <div className="flex h-full flex-col bg-card">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-2 text-[13px]">
          <MenuToggle />
          <span className="mr-1 h-4 border-l" />
          <GitPullRequest className="size-4 shrink-0 text-muted-foreground" />
          <span className="hidden max-w-40 truncate text-muted-foreground sm:inline">{tree.repo}</span>
          <ChevronRight className="hidden size-3 shrink-0 text-muted-foreground sm:block" />
          <span className="truncate font-medium" title={label(tree)}>
            {label(tree)}
          </span>
          <VerdictBadge state={verdict?.state ?? null} />
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button size="sm" variant="outline" aria-expanded={chat} onClick={() => setChat(!chat)}>
            Chat
          </Button>
          <Button
            size="sm"
            title={base ? "Merge into " + base : "Merge"}
            disabled={!ready || busy}
            onClick={() => {
              if (view && ready) {
                void act(async () => {
                  await write(path + ":deliver", { version: view.version, how: "merge", into: base });
                  setMerging(true);
                }, "Merge requested.");
              }
            }}
          >
            {merging ? "Merging…" : "Merge"}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button disabled={busy} variant="ghost" size="icon-sm" aria-label="More actions">
                <Ellipsis />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem
                disabled={running}
                onSelect={() =>
                  void act(async () => {
                    const result = (await write(path + "/runs", { scope: "full" })) as Run;
                    const id = result.id;
                    if (id) {
                      setStarted((prev) => [id, ...prev]);
                      setPicked("");
                      setHistory(false);
                      setTab("Tests");
                    }
                  }, "Full test run requested.")
                }
              >
                <Play />
                Run all tests
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => {
                  setHistory(true);
                  setTab("Tests");
                }}
              >
                View run history
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                disabled={!tree.path}
                onSelect={() => {
                  window.location.href = "vscode://file" + tree.path.split("/").map(encodeURIComponent).join("/");
                }}
              >
                Open in editor
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => void act(() => write(path + ":reveal", {}), "Folder requested.")}>
                Open in Finder
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={!tree.branch}
                onSelect={() => void act(() => navigator.clipboard.writeText(tree.branch), "Branch name copied.")}
              >
                Copy branch name
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={!tree.path}
                onSelect={() => void act(() => navigator.clipboard.writeText(tree.path), "Worktree path copied.")}
              >
                Copy worktree path
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                disabled={!!ids.length || checkout.loading || checkout.failed}
                onSelect={() =>
                  void act(async () => {
                    await write(path);
                    onRemoved();
                  }, "")
                }
              >
                Remove from Redpact
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      {notice && (
        <p role="status" className="bg-accent px-7 py-2 text-sm text-accent-foreground">
          {notice}
        </p>
      )}
      <div className="relative flex min-h-0 flex-1">
        <div className="min-w-0 flex-1 overflow-auto px-4 pt-6 pb-12 sm:px-7 lg:px-10">
          <div className={tab === "Diff" ? "" : "mx-auto max-w-4xl"}>
            <h1 className="mb-3 text-[22px] leading-tight font-semibold tracking-tight wrap-anywhere sm:text-2xl">
              {hasTitle ? title : label(tree)}
            </h1>
            <div className="mb-6 flex flex-wrap items-center gap-x-2 gap-y-2 text-xs text-muted-foreground">
              <code className="flex max-w-full items-center gap-1.5 rounded bg-muted px-2 py-1">
                <GitBranch className="size-3.5 shrink-0" />
                <span className="truncate">{label(tree)}</span>
              </code>
              {base && (
                <>
                  <ArrowRight className="size-3.5" />
                  <span className="sr-only">Base branch</span>
                  <code className="max-w-full truncate rounded bg-muted px-2 py-1">{base}</code>
                </>
              )}
              {view && (
                <>
                  <span className="mx-1 h-3 border-l" />
                  <span>
                    {view.facts.files.changed} {view.facts.files.changed === 1 ? "file" : "files"}
                  </span>
                  <span className="font-medium text-success">+{view.facts.files.insertions}</span>
                  <span className="font-medium text-destructive">−{view.facts.files.deletions}</span>
                </>
              )}
            </div>
            <Tabs value={tab} onValueChange={setTab} className="gap-6">
              <div className="flex overflow-x-auto overflow-y-hidden">
                <TabsList aria-label="Review">
                  {Object.entries({ Report: FileText, Diff: Files, Tests: FlaskConical, Agents: Bot }).map(([name, Icon]) => (
                    <TabsTrigger value={name} key={name} className="px-2 text-[13px] sm:px-3">
                      <Icon aria-hidden="true" className="hidden size-3.5! sm:block" />
                      {name}
                      {counts[name] !== undefined && <span className="text-xs tabular-nums text-muted-foreground">{counts[name]}</span>}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>
              <TabsContent value="Report">
                {view?.summary ? (
                  <Report view={view} hasTitle={hasTitle} showChanges={() => setTab("Diff")} />
                ) : report.failed ? (
                  "Couldn’t load the report."
                ) : report.loading ? (
                  "Loading report…"
                ) : (
                  "No report yet"
                )}
              </TabsContent>
              <TabsContent value="Diff">
                {changes.failed ? (
                  "Couldn’t load changes."
                ) : changes.loading ? (
                  "Loading changes…"
                ) : !changes.data?.files?.length ? (
                  "No changes"
                ) : (
                  <div className="space-y-3">
                    {changes.data.files.map((file, i) => (
                      <FileDiff key={file.path} file={file} initial={i === 0} />
                    ))}
                  </div>
                )}
                {changes.data?.truncated && <p>Showing part of the changes.</p>}
              </TabsContent>
              <TabsContent value="Tests">
                {history && (
                  <section className="mb-5 flex flex-col items-start gap-2">
                    <h2 className="font-semibold">Recent runs</h2>
                    {ids.length
                      ? ids.map((id) => (
                          <Button key={id} variant={id === current ? "secondary" : "ghost"} onClick={() => setPicked(id)}>
                            {id}
                          </Button>
                        ))
                      : "No runs yet"}
                  </section>
                )}
                {run.failed ? (
                  "Couldn’t load results."
                ) : run.data ? (
                  <TestResults tests={run.data.tests ?? []} base={base} />
                ) : commands.failed || commands.data?.error ? (
                  "Couldn’t load tests."
                ) : tests.length ? (
                  <Table aria-label="Configured tests">
                    <TableHeader>
                      <TableRow>
                        <TableHead>Test</TableHead>
                        <TableHead>Command</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {tests.map((test) => (
                        <TableRow key={test.name}>
                          <TableCell className="font-medium">{test.name}</TableCell>
                          <TableCell className="whitespace-normal">
                            <code className="wrap-anywhere text-xs">{test.command}</code>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  "No tests configured"
                )}
              </TabsContent>
              <TabsContent value="Agents">{agents.failed ? "Couldn’t load agents." : <AgentRuns agents={agents.data ?? []} />}</TabsContent>
            </Tabs>
          </div>
        </div>
        <div className={chat ? "contents" : "hidden"}>
          <ChatPanel read={read} write={write} path={path} onClose={() => setChat(false)} onSent={() => setRevision((n) => n + 1)} />
        </div>
      </div>
    </div>
  );
}

function Report({ view, hasTitle, showChanges }: { view: View; hasTitle: boolean; showChanges: () => void }) {
  const { summary, facts, version } = view;
  if (!summary) {
    return null;
  }
  return (
    <article className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 border-t pt-5">
        <h2 className="mr-auto font-semibold">Work report · v{version}</h2>
        <Button size="sm" variant="ghost" className="text-xs text-muted-foreground" onClick={showChanges}>
          View changes
          <ArrowRight data-icon="inline-end" />
        </Button>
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
      {!!facts.commits?.length && (
        <section className="mt-8 space-y-4 border-t pt-5">
          <h2 className="flex items-center gap-2 font-semibold">
            <GitCommitHorizontal className="size-4 text-muted-foreground" /> Commits{" "}
            <span className="text-xs text-muted-foreground">{facts.commits.length}</span>
          </h2>
          <CommitHistory commits={facts.commits} />
        </section>
      )}
    </article>
  );
}
