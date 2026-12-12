import { useState } from "react";
import { RefreshCw } from "lucide-react";
import type { Graph } from "@/api/generated/git";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectGroup, SelectItem } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { WorktreeList } from "@/components/work/worktree-list";
import { AppSidebar, MenuToggle } from "./app-sidebar";
import { GitGraph } from "./git-graph";
import { type Workspace, type Tree, type Navigation } from "./navigation";

import { Worktree } from "./worktree";
import { readApi, writeApi, useResource, type Read, type Write } from "./resource";
const escapeId = encodeURIComponent;
export function App({ read = readApi, write = writeApi, initialCheckout = "" }: { read?: Read; write?: Write; initialCheckout?: string }) {
  const [revision, setRevision] = useState(0);
  const [projectId, setProjectId] = useState("");
  const [repoId, setRepoId] = useState("");
  const [page, setPage] = useState<Navigation["page"]>(initialCheckout ? "Work" : "Git Graph");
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
  const tree = trees.find((t) => t.checkoutId === checkout);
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
    navigate("Git Graph");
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
    if (page === "Inbox") {
      return (
        <WorktreeList
          items={trees}
          selectedId={null}
          onSelect={(id) =>
            navigate(
              "Work",
              trees.find((t) => t.checkoutId === id),
            )
          }
        />
      );
    }

    if (!repo) {
      return <p>No connected repositories</p>;
    }
    return graph.data && <GitGraph graph={graph.data} />;
  }
  return (
    <TooltipProvider>
      <SidebarProvider className="h-dvh overflow-hidden md:max-lg:[--sidebar-width:13rem]!">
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

        <main className="min-w-0 flex-1 overflow-auto bg-background">
          {tree ? (
            <Worktree
              key={tree.checkoutId}
              tree={tree}
              read={read}
              write={write}
              onRemoved={() => {
                navigate("Git Graph");
                setRevision((n) => n + 1);
              }}
            />
          ) : (
            <div className="flex h-full flex-col">
              <header className="flex shrink-0 items-center gap-3 border-b bg-card px-4 py-4 sm:px-7">
                <MenuToggle />
                <h1 className="mr-auto text-lg font-semibold tracking-tight">{page}</h1>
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
              <div className="flex-1 overflow-auto p-4 sm:p-7">
                <Card className="mx-auto max-w-6xl">
                  <CardContent className="min-h-52">
                    {inbox.data?.warnings?.length ? (
                      <p role="status" className="mb-4 text-muted-foreground">
                        Some worktrees couldn’t be loaded.
                      </p>
                    ) : null}
                    {content()}
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </main>
      </SidebarProvider>
    </TooltipProvider>
  );
}
