import { useState } from "react";
import { RefreshCw } from "lucide-react";
import type { Graph } from "@/api/generated/git";
import { Button } from "@/components/ui/button";
import { SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectGroup, SelectItem } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";

import { AppSidebar, MenuToggle } from "./app-sidebar";
import { GitGraph } from "./git-graph";
import { type Workspace, type Tree, type Navigation } from "./navigation";

import { ReviewDetail } from "./review-detail";
import { readApi, writeApi, useResource, type Read, type Write } from "./resource";
const escapeId = encodeURIComponent;
export function App({ read = readApi, write = writeApi, initialCheckout = "" }: { read?: Read; write?: Write; initialCheckout?: string }) {
  const [revision, setRevision] = useState(0);
  const [projectId, setProjectId] = useState("");
  const [repoId, setRepoId] = useState("");
  const [page, setPage] = useState<Navigation["page"]>(initialCheckout ? "Work" : "Inbox");
  const [checkout, setCheckout] = useState(initialCheckout);
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const projects = useResource<Workspace[]>(read, "projects", revision);
  const project = projects.data?.find((p) => p.id === projectId) ?? projects.data?.[0];
  const inbox = useResource<{ rows: Tree[]; warnings: string[] }>(
    read,
    project ? "projects/" + escapeId(project.id) + "/inbox" : "",
    revision,
  );
  const trees = inbox.data?.rows ?? [];
  const repos = project?.repos?.filter((r) => r.known) ?? [];
  const tree = page === "Git Graph" ? undefined : (trees.find((t) => t.checkoutId === checkout) ?? trees[0]);
  const repo = repos.find((r) => r.id === (tree?.repoId ?? repoId)) ?? repos[0];
  const repoPath = repo ? "repos/" + escapeId(repo.id) : "";
  const graph = useResource<Graph>(read, repoPath && page === "Git Graph" ? repoPath + "/graph" : "", revision);
  function navigate(next: Navigation["page"], selected?: Tree) {
    setPage(next);
    setCheckout(selected?.checkoutId ?? "");
    if (selected) {
      setRepoId(selected.repoId);
    }
  }
  function switchProject(id: string) {
    setProjectId(id);
    setRepoId("");
    navigate("Inbox");
  }
  const resources = [projects, inbox, graph];
  const loading = resources.some((r) => r.loading);
  const failed = resources.some((r) => r.failed);
  const navigation = { page, tree, trees, navigate };
  function content() {
    if (projects.failed) {
      return <p role="alert">Couldn’t load projects from Redpact.</p>;
    }
    if (projects.loading) {
      return <Spinner />;
    }
    if (!project) {
      return <p>No projects yet</p>;
    }
    if (failed) {
      return <p role="alert">Couldn’t load {page.toLowerCase()} for this project.</p>;
    }
    if (loading) {
      return <Spinner />;
    }
    if (page !== "Git Graph") {
      return <p>No worktrees</p>;
    }

    if (!repo) {
      return <p>No connected repositories</p>;
    }
    return graph.data && <GitGraph graph={graph.data} />;
  }
  return (
    <TooltipProvider>
      <SidebarProvider
        onPointerDownCapture={({ target }) => {
          if (target instanceof Element) {
            target.closest("button")?.setAttribute("data-pointer-focus", "");
          }
        }}
        onBlurCapture={({ target }) => target.removeAttribute("data-pointer-focus")}
        onKeyDownCapture={({ target }) => {
          if (target instanceof Element) {
            target.closest("button")?.removeAttribute("data-pointer-focus");
          }
        }}
        className="h-dvh overflow-hidden md:max-lg:[--sidebar-width:12rem]! lg:[--sidebar-width:15rem]!"
      >
        <AppSidebar
          {...navigation}
          loading={projects.loading || inbox.loading}
          projects={projects.data ?? []}
          project={project}
          onProject={switchProject}

          dark={dark}
          onDark={(value) => {
            document.documentElement.classList.toggle("dark", value);
            setDark(value);
          }}
        />

        <main className="min-w-0 flex-1 overflow-auto bg-background md:rounded-l-xl md:border-l">
          {tree ? (
            <ReviewDetail
              key={tree.checkoutId}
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
              <header className="flex shrink-0 items-center gap-3 border-b bg-card px-4 py-2 sm:px-5">
                <MenuToggle />
                <h1 className="mr-auto text-sm font-semibold">{page === "Git Graph" ? page : "Reviews"}</h1>
                {repo && repos.length > 1 && page === "Git Graph" && (
                  <Select
                    value={repo.id}
                    onValueChange={(id) => {
                      setRepoId(id);
                      setCheckout("");
                    }}
                  >
                    <SelectTrigger aria-label="Repository">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {repos.map((r) => (
                          <SelectItem key={r.id} value={r.id}>
                            {r.name}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                )}
                <Button variant="ghost" size="icon" aria-label="Refresh" onClick={() => setRevision((n) => n + 1)}>
                  <RefreshCw />
                </Button>
              </header>
              <div className={page === "Inbox" ? "flex-1 overflow-auto text-sm" : "flex-1 overflow-auto px-4 py-5 text-sm sm:px-6"}>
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
