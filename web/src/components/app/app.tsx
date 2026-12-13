import { pointerFocus } from "@/lib/pointer-focus";
import { useCallback, useEffect, useState } from "react";
import type { Graph } from "@/api/generated/git";
import { SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { Checkout, Run } from "@/api/generated/evidence";
import { Button } from "@/components/ui/button";
import { createChatStore } from "./chat-panel";
import { ConnectRepository, Infrastructure } from "./project-tools";
import { Spinner } from "@/components/ui/spinner";

import { PageHeader } from "./page-header";
import { AppSidebar } from "./app-sidebar";
import { GitGraph } from "./git-graph";
import { type Workspace, type Tree, type Navigation } from "./navigation";

import { ReviewDetail } from "./review-detail";
import { readApi, writeApi, useResource, type Read, type Write } from "./resource";
const escapeId = encodeURIComponent;
function linkedRun() {
  return /^#\/runs\/([A-Za-z0-9_-]+)$/.exec(window.location.hash)?.[1] ?? "";
}

export function App({ read = readApi, write = writeApi, initialCheckout = "" }: { read?: Read; write?: Write; initialCheckout?: string }) {
  const [revision, setRevision] = useState(0);
  const [chatStore] = useState(createChatStore);
  const refresh = useCallback(() => setRevision((n) => n + 1), []);
  const [runId, setRunId] = useState(linkedRun);
  useEffect(() => {
    function onHash() {
      setRunId(linkedRun());
    }
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const linked = useResource<Run>(read, runId ? "runs/" + escapeId(runId) : "", revision);
  const owner = useResource<Checkout>(read, linked.data?.checkoutId ? "checkouts/" + escapeId(linked.data.checkoutId) : "", revision);
  const [projectId, setProjectId] = useState("");
  const [repoId, setRepoId] = useState("");
  const [page, setPage] = useState<Navigation["page"]>(initialCheckout ? "Work" : "Inbox");
  const [checkout, setCheckout] = useState(initialCheckout);
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const projects = useResource<Workspace[]>(read, "projects", revision);
  const project = runId
    ? projects.data?.find((p) => p.id === owner.data?.projectId)
    : (projects.data?.find((p) => p.id === projectId) ?? projects.data?.[0]);
  const inbox = useResource<{ rows: Tree[]; warnings: string[] }>(
    read,
    project ? "projects/" + escapeId(project.id) + "/inbox" : "",
    revision,
  );
  const trees = inbox.data?.rows ?? [];
  const repos = project?.repos?.filter((r) => r.known) ?? [];
  const activePage = runId ? "Work" : page;
  const tree = runId
    ? trees.find((t) => t.checkoutId === linked.data?.checkoutId)
    : activePage === "Work" || activePage === "Inbox"
      ? (trees.find((t) => t.checkoutId === checkout) ?? trees[0])
      : undefined;
  const repo = repos.find((r) => r.id === (tree?.repoId ?? repoId)) ?? repos[0];
  const repoPath = repo ? "repos/" + escapeId(repo.id) : "";
  const graph = useResource<Graph>(read, repoPath && activePage === "Git Graph" ? repoPath + "/graph" : "", revision);
  function navigate(next: Navigation["page"], selected?: Tree) {
    if (runId) {
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
      setRunId("");
      setProjectId(project?.id ?? "");
    }
    setPage(next);
    setCheckout(selected?.checkoutId ?? "");
    if (selected) {
      setRepoId(selected.repoId);
    }
  }
  function switchProject(id: string) {
    navigate("Inbox");
    setProjectId(id);
    setRepoId("");
  }
  function connected(id: string) {
    switchProject(id);
    refresh();
  }
  const resources = [projects, inbox, graph, linked, owner];
  const loading = resources.some((r) => r.loading);
  const failed = resources.some((r) => r.failed);
  const navigation = { page: activePage, tree, trees, navigate };
  function content() {
    if (projects.failed) {
      return <p role="alert">Couldn’t load projects from Redpact.</p>;
    }
    if (projects.loading) {
      return <Spinner />;
    }
    if (runId) {
      return loading ? (
        <Spinner />
      ) : (
        <div className="flex flex-col items-start gap-3 p-5">
          <p role="alert">Couldn’t open this run in its worktree.</p>
          <Button variant="outline" onClick={() => navigate("Inbox")}>
            Back to worktrees
          </Button>
        </div>
      );
    }
    if (!project) {
      return <ConnectRepository write={write} onConnected={connected} />;
    }
    if (failed) {
      return <p role="alert">Couldn’t load {page.toLowerCase()} for this project.</p>;
    }
    if (loading) {
      return <Spinner />;
    }
    if (page === "Infrastructure") {
      return <Infrastructure project={project} read={read} revision={revision} />;
    }
    if (page !== "Git Graph") {
      return <p>No worktrees</p>;
    }

    if (!repo) {
      return <p>No connected repositories</p>;
    }
    return graph.data && <GitGraph read={read} graph={graph.data} />;
  }
  return (
    <TooltipProvider>
      <SidebarProvider {...pointerFocus} className="h-dvh overflow-hidden md:max-lg:[--sidebar-width:12rem]! lg:[--sidebar-width:15rem]!">
        <AppSidebar
          {...navigation}
          loading={projects.loading || inbox.loading}
          projects={projects.data ?? []}
          project={project}
          onProject={switchProject}
          read={read}
          write={write}
          onConnected={connected}

          dark={dark}
          onDark={(value) => {
            document.documentElement.classList.toggle("dark", value);
            setDark(value);
          }}
        />

        <main className="min-w-0 flex-1 overflow-auto bg-background md:rounded-l-xl md:border-l">
          {tree ? (
            <ReviewDetail
              key={tree.checkoutId + ":" + runId}
              chatStore={chatStore}
              initialRunId={runId || undefined}
              onRefresh={refresh}
              tree={tree}
              warning={!!inbox.data?.warnings?.length}
              read={read}
              write={write}
              onRemoved={() => {
                navigate("Inbox");
                setRevision((n) => n + 1);
              }}
            />
          ) : (
            <div className="flex h-full flex-col">
              <PageHeader
                title={runId ? "Test run" : page === "Git Graph" || page === "Infrastructure" ? page : "Worktrees"}
                context={
                  activePage === "Infrastructure"
                    ? project?.name
                    : activePage === "Git Graph" && repos.length === 1
                      ? repo?.name
                      : undefined
                }
                repos={activePage === "Git Graph" ? repos : []}
                repoId={repo?.id}
                onRepository={(id) => {
                  setRepoId(id);
                  setCheckout("");
                }}
                onRefresh={refresh}
              />
              <div
                className={
                  (activePage === "Git Graph" && graph.data) || (activePage === "Infrastructure" && project && !loading && !failed)
                    ? "min-h-0 flex-1 overflow-auto text-sm"
                    : "min-h-0 flex-1 overflow-auto p-5 text-sm"
                }
              >
                {inbox.data?.warnings?.length ? (
                  <p role="status" className="mb-4 text-muted-foreground">
                    Some worktrees couldn’t be loaded.
                  </p>
                ) : null}
                {content()}
              </div>
            </div>
          )}
        </main>
      </SidebarProvider>
    </TooltipProvider>
  );
}
