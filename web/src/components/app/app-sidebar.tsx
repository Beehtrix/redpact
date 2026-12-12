import { Reviews } from "./reviews";

import { useCallback, useEffect, useState } from "react";
import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { SidebarTrigger } from "@/components/ui/sidebar";

import { Switch } from "@/components/ui/switch";
import { Field, FieldLabel } from "@/components/ui/field";
import { Sidebar, SidebarContent, useSidebar } from "@/components/ui/sidebar";
import { label, pageNames, type Navigation, type Workspace, type Tree } from "./navigation";

type Props = Navigation & {
  loading: boolean;
  projects: Workspace[];
  project?: Workspace;
  onProject: (id: string) => void;
  dark: boolean;
  onDark: (value: boolean) => void;
};

export function AppSidebar({ tree, loading, projects, project, onProject, trees, navigate, dark, onDark }: Props) {
  const [panel, setPanel] = useState<"Search" | "Settings" | null>(null);
  const [query, setQuery] = useState("");
  const search = useCallback(() => {
    setQuery("");
    setPanel("Search");
  }, []);
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        search();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [search]);
  const { setOpenMobile } = useSidebar();
  function select(next: Navigation["page"], selected?: Tree) {
    navigate(next, selected);
    setOpenMobile(false);
  }
  const options = [
    ...pageNames.map((name) => ({ id: "page-" + name, text: name === "Inbox" ? "Reviews" : name, detail: "Page", go: () => select(name) })),
    ...trees.map((t) => ({ id: t.checkoutId, text: label(t), detail: t.repo, go: () => select("Work", t) })),
  ].filter((o) => (o.text + " " + o.detail).toLowerCase().includes(query.trim().toLowerCase()));
  function choose(go: () => void) {
    setPanel(null);
    go();
  }
  return (
    <>
      <Sidebar className="**:data-[slot=sidebar-inner]:bg-foreground/[0.04]">
        <div className="flex h-11 shrink-0 items-center gap-1 px-3">
          <h2 aria-label="Reviews" className="mr-auto">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  disabled={!projects.length}
                  aria-label={"Switch project, " + (project?.name ?? "No project")}
                  className="px-2 text-sm font-medium"
                >
                  Reviews
                  <ChevronDown className="ml-auto text-muted-foreground" aria-hidden="true" data-icon="inline-end" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuRadioGroup
                  value={project?.id}
                  onValueChange={(id) => {
                    onProject(id);
                    setOpenMobile(false);
                  }}
                >
                  {projects.map((p) => (
                    <DropdownMenuRadioItem value={p.id} key={p.id}>
                      <span className="truncate">{p.name}</span>
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </h2>
          <Button size="icon-sm" aria-label="Settings" variant="ghost" onClick={() => setPanel("Settings")}>
            <SlidersHorizontal />
          </Button>
          <Button size="icon-sm" aria-label="Search" title="Search (⌘K)" variant="outline" className="rounded-full" onClick={search}>
            <Search />
          </Button>
        </div>
        <SidebarContent className="px-3 pt-2">
          {loading && !trees.length ? (
            <p>Loading worktrees…</p>
          ) : (
            <Reviews key={project?.id} trees={trees} selected={tree} select={(t) => select("Work", t)} />
          )}
        </SidebarContent>
      </Sidebar>
      <Dialog
        open={!!panel}
        onOpenChange={(open) => {
          if (!open) {
            setPanel(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{panel}</DialogTitle>
            <DialogDescription className="sr-only">{panel === "Search" ? "Pages and worktrees" : "Appearance"}</DialogDescription>
          </DialogHeader>
          {panel === "Settings" ? (
            <Field orientation="horizontal">
              <FieldLabel htmlFor="appearance">Dark mode</FieldLabel>
              <Switch id="appearance" checked={dark} onCheckedChange={onDark} />
            </Field>
          ) : (
            <>
              {panel === "Search" && (
                <Input
                  aria-label="Search pages and worktrees"
                  placeholder="Search pages and worktrees"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.nativeEvent.isComposing && options[0]) {
                      choose(options[0].go);
                    }
                  }}
                />
              )}
              <div className="flex max-h-[50dvh] flex-col gap-1 overflow-auto">
                {options.map((o) => (
                  <Button key={o.id} variant="ghost" className="w-full justify-between" onClick={() => choose(o.go)}>
                    <span className="truncate">{o.text}</span>
                    <span className="max-w-1/2 truncate text-xs text-muted-foreground">{o.detail}</span>
                  </Button>
                ))}
                {!options.length && <p className="text-sm text-muted-foreground">No matches</p>}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

export function MenuToggle() {
  const { open, openMobile, isMobile } = useSidebar();
  return (
    <SidebarTrigger
      aria-label="Toggle sidebar"
      aria-expanded={isMobile ? openMobile : open}
      className="shrink-0 text-muted-foreground hover:text-foreground aria-expanded:not-hover:bg-transparent aria-expanded:not-hover:text-muted-foreground"
    />
  );
}
