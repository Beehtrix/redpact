// Reviews split view adapted from github.com/ln-dev7/circle (MIT, licenses/circle.txt).
import { useState, useEffect } from "react";
import { WorktreeHeader } from "./worktree-header";
import { ReviewToolbar } from "./review-toolbar";
import { ReviewOverview } from "./review-overview";
import { ReviewDiff } from "./review-diff";
import type { View } from "@/api/generated/report";
import type { Listing } from "@/api/generated/config";
import type { Changes } from "@/api/generated/git";
import type { Checkout, Run } from "@/api/generated/evidence";
import { Tabs, TabsContent } from "@/components/ui/tabs";

import { WorktreeTests } from "@/components/work/test-results";
import { label, type Tree } from "./navigation";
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
      <WorktreeHeader
        tree={tree}
        files={view?.facts.files}
        busy={busy}
        running={running}
        status={merging ? "Merging…" : running ? "Tests running" : undefined}
        canRemove={!ids.length && !checkout.loading && !checkout.failed}
        runAll={runAll}
        onHistory={() => {
          setHistory(true);
          setTab("Tests");
        }}
        onReveal={() => void act(() => write(path + ":reveal", {}), "Folder requested.")}
        onCopy={(value, message) => void act(() => navigator.clipboard.writeText(value), message)}
        onRemove={() =>
          void act(async () => {
            await write(path);
            onRemoved();
          }, "")
        }
      />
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
            <WorktreeTests
              branch={label(tree)}
              base={base}
              run={run}
              tests={tests}
              commandsLoading={commands.loading}
              commandsFailed={!!(commands.failed || commands.data?.error)}
              history={history}
              onHistory={setHistory}
              ids={ids}
              current={current}
              onPick={setPicked}
              running={running}
              busy={busy}
              onRun={runAll}
            />
          </TabsContent>
          <div className={chat ? "contents" : "hidden"}>
            <ChatPanel read={read} write={write} path={path} onClose={() => setChat(false)} onSent={() => setRevision((n) => n + 1)} />
          </div>
        </div>
      </Tabs>
    </div>
  );
}
