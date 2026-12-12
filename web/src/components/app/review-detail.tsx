// Reviews split view adapted from github.com/ln-dev7/circle (MIT, licenses/circle.txt).
import { useState, useEffect } from "react";
import { ChevronRight, Ellipsis, Play } from "lucide-react";
import { ReviewToolbar } from "./review-toolbar";
import { ReviewOverview } from "./review-overview";
import { ReviewDiff } from "./review-diff";
import { ReviewIcon } from "./reviews";
import type { View } from "@/api/generated/report";
import type { Listing } from "@/api/generated/config";
import type { Changes } from "@/api/generated/git";
import type { Checkout, Run } from "@/api/generated/evidence";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent } from "@/components/ui/tabs";

import { TestResults } from "@/components/work/test-results";
import { label, type Tree } from "./navigation";
import { MenuToggle } from "./app-sidebar";
import { ChatPanel } from "./chat-panel";
import { useResource, type Read, type Write } from "./resource";

export function ReviewDetail({
  warning,
  tree,
  read,
  write,
  onRemoved,
}: {
  warning: boolean;
  tree: Tree;
  read: Read;
  write: Write;
  onRemoved: () => void;
}) {
  const [tab, setTab] = useState("Report");

  const [file, setFile] = useState("");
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
  const [review, setReview] = useState<{ changedAt?: string; paths: Set<string> }>({ paths: new Set() });
  const changes = useResource<Changes>(read, tab === "Diff" ? path + "/changes" : "", 0);
  const changedAt = changes.data?.changedAt;
  const reviewed = review.changedAt === changedAt ? review.paths : new Set<string>();
  function markReviewed(pathname: string, checked: boolean) {
    const paths = new Set(reviewed);
    if (checked) {
      paths.add(pathname);
    } else {
      paths.delete(pathname);
    }
    setReview({ changedAt, paths });
  }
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

  function runAll() {
    void act(async () => {
      const result = (await write(path + "/runs", { scope: "full" })) as Run;
      const id = result.id;
      if (id) {
        setStarted((prev) => [id, ...prev]);
        setPicked("");
        setHistory(false);
        setTab("Tests");
      }
    }, "Full test run requested.");
  }
  function open(name: "Tests" | "Chat" | "Diff", filePath = "") {
    if (name === "Chat") {
      setChat(true);
      return;
    }
    if (name === "Diff") {
      setFile(filePath);
      setTab(name);
      return;
    }
    setHistory(false);
    setTab(name);
  }
  return (
    <div className="flex h-full flex-col overflow-hidden">
      <header className="flex h-11 shrink-0 items-center gap-2 border-b px-3 text-[13px]">
        <MenuToggle />
        <span className="hidden max-w-36 truncate text-muted-foreground sm:block">{tree.repo}</span>
        <ChevronRight className="hidden size-3 shrink-0 text-muted-foreground sm:block" />
        <ReviewIcon tree={tree} />
        <span className="truncate font-medium">{tree.title || label(tree)}</span>
        {view && (
          <span className="hidden shrink-0 gap-1.5 text-xs sm:flex">
            <span className="text-success">+{view.facts.files.insertions}</span>
            <span className="text-destructive">−{view.facts.files.deletions}</span>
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
      </header>
      {warning && <p role="status">Some worktrees couldn’t be loaded.</p>}
      {notice && (
        <p role="status" className="bg-accent px-7 py-2 text-sm text-accent-foreground">
          {notice}
        </p>
      )}

      <Tabs
        value={tab}
        onValueChange={(name) => {
          setTab(name);
          setHistory(false);
          setFile("");
        }}
        className="min-h-0 flex-1 gap-0"
      >
        <ReviewToolbar
          base={base}
          disabled={!ready || busy}
          merging={merging}
          chat={chat}
          onAgent={() => setChat(!chat)}
          onMerge={() => {
            if (view && ready) {
              void act(async () => {
                await write(path + ":deliver", { version: view.version, how: "merge", into: base });
                setMerging(true);
              }, "Merge requested.");
            }
          }}
        />
        <div className="relative flex min-h-0 flex-1">
          <TabsContent value="Report" className="@container min-w-0 overflow-auto">
            <ReviewOverview
              tree={tree}
              view={view}
              title={hasTitle ? title : ""}
              base={base ?? ""}
              status={verdict?.state ?? null}
              tests={run.data?.tests?.length ?? tests.length}
              open={open}
              loading={report.loading}
              failed={report.failed}
            />
          </TabsContent>
          <TabsContent value="Diff" className="min-w-0 overflow-auto">
            <ReviewDiff
              reviewed={reviewed}
              onReview={markReviewed}
              changes={changes}
              filePath={file}
              commits={view?.facts.commits ?? []}
              stats={tree.files ?? []}
            />
          </TabsContent>
          <TabsContent value="Tests" className="min-w-0 overflow-auto">
            <div className="mx-auto max-w-5xl px-5 py-7 lg:px-10">
              <div className="mb-6 flex flex-wrap items-center gap-2">
                <div className="mr-auto">
                  <h1 className="text-xl font-semibold tracking-tight">Tests</h1>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {run.data ? run.data.status : tests.length + " configured"} · {label(tree)}
                  </p>
                </div>
                <Button variant="ghost" size="sm" aria-expanded={history} onClick={() => setHistory(!history)}>
                  Run history
                </Button>
                <Button variant="outline" size="sm" disabled={busy || running} onClick={runAll}>
                  {running ? "Running…" : "Run all tests"}
                </Button>
              </div>
              {history && (
                <section className="mb-5 flex flex-wrap items-center gap-2 rounded-lg border bg-card p-3">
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
              <div className="overflow-hidden rounded-lg border bg-card">
                {run.loading || (!run.data && commands.loading) ? (
                  "Loading tests…"
                ) : run.failed ? (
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
                  <p className="p-5 text-muted-foreground">No tests configured</p>
                )}
              </div>
            </div>
          </TabsContent>
          <div className={chat ? "contents" : "hidden"}>
            <ChatPanel read={read} write={write} path={path} onClose={() => setChat(false)} onSent={() => setRevision((n) => n + 1)} />
          </div>
        </div>
      </Tabs>
    </div>
  );
}
