import logo from "@/assets/redpact.svg";
import { useCallback, useEffect, useState } from "react";
import { ChevronDown, Search, Settings } from "lucide-react";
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
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import { label, pages, pageNames, type Navigation, type Workspace, type Tree } from "./navigation";

type Props = Navigation & {
  loading: boolean;
  projects: Workspace[];
  project?: Workspace;
  onProject: (id: string) => void;
  dark: boolean;
  onDark: (value: boolean) => void;
};

export function AppSidebar({ page, tree, loading, projects, project, onProject, trees, navigate, dark, onDark }: Props) {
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
  const pending = trees.filter((t) => t.group === "needs_you").length;
  const multiple = new Set(trees.map((t) => t.repoId)).size > 1;
  const options = [
    ...pageNames.map((name) => ({ id: "page-" + name, text: name, detail: "Page", go: () => select(name) })),
    ...trees.map((t) => ({ id: t.checkoutId, text: label(t), detail: t.repo, go: () => select("Work", t) })),
  ].filter((o) => (o.text + " " + o.detail).toLowerCase().includes(query.trim().toLowerCase()));
  function choose(go: () => void) {
    setPanel(null);
    go();
  }
  return (
    <>
      <Sidebar>
        <div className="flex flex-col gap-4 px-3 pt-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                disabled={!projects.length}
                aria-label={"Switch project, " + (project?.name ?? "No project")}
                className="h-11 w-full justify-start px-3 text-lg font-semibold tracking-tight"
              >
                <span
                  aria-hidden="true"
                  className="size-8 shrink-0 bg-primary"
                  style={{ mask: 'url("' + logo + '") center / contain no-repeat' }}
                />
                <span className="truncate">{project?.name ?? "Projects"}</span>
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

          <Button
            variant="secondary"
            aria-label="Search"
            aria-keyshortcuts="Meta+K Control+K"
            className="h-10 justify-start gap-3 rounded-xl px-4 text-muted-foreground"
            onClick={search}
          >
            <Search /> Search <kbd className="ml-auto font-sans text-xs">⌘ K</kbd>
          </Button>
        </div>
        <SidebarContent className="gap-4 px-3 py-5">
          <nav aria-label="Main">
            <SidebarGroup className="p-0">
              <SidebarGroupContent>
                <SidebarMenu className="gap-1">
                  {pageNames.map((name) => {
                    const Icon = pages[name];
                    return (
                      <SidebarMenuItem key={name}>
                        <SidebarMenuButton
                          className="h-11 gap-3 rounded-xl px-4 text-[15px] [&_svg]:size-[18px]"
                          isActive={page === name}
                          aria-current={page === name ? "page" : undefined}
                          onClick={() => select(name)}
                        >
                          <Icon aria-hidden="true" strokeWidth={1.8} />
                          <span>{name}</span>
                          {name === "Inbox" && pending > 0 && (
                            <span className="ml-auto rounded-full bg-accent px-2 text-xs font-medium text-accent-foreground">
                              {pending}
                            </span>
                          )}
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </nav>
          <SidebarSeparator className="data-horizontal:w-auto" />
          <nav aria-label="Worktrees">
            <SidebarGroup className="p-0">
              <SidebarGroupLabel className="mb-1 px-4 text-xs font-medium text-muted-foreground">Worktrees</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {trees.map((item) => (
                    <SidebarMenuItem key={item.checkoutId}>
                      <SidebarMenuButton
                        className="h-10 gap-3 px-4"
                        title={label(item)}
                        isActive={tree?.checkoutId === item.checkoutId}
                        aria-current={tree?.checkoutId === item.checkoutId ? "true" : undefined}
                        onClick={() => select("Work", item)}
                      >
                        <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center">
                          <span
                            className={
                              item.verdict?.state === "ready"
                                ? "size-2 rounded-full bg-primary"
                                : item.verdict?.state === "blocked"
                                  ? "size-2 rounded-full bg-destructive"
                                  : "size-2 rounded-full border border-muted-foreground"
                            }
                          />
                        </span>
                        <span>
                          {multiple && item.repo + " / "}
                          {label(item)}
                        </span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
                {!trees.length && (
                  <p className="px-4 py-2 text-sm text-muted-foreground">{loading ? "Loading worktrees…" : "No worktrees"}</p>
                )}
              </SidebarGroupContent>
            </SidebarGroup>
          </nav>
        </SidebarContent>

        <div className="flex items-center gap-1 border-t p-3">
          <Button className="flex-1 justify-start gap-3 px-4" variant="ghost" onClick={() => setPanel("Settings")}>
            <Settings />
            Settings
          </Button>
        </div>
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
