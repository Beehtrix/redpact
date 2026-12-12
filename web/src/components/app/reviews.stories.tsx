import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppSidebar, MenuToggle } from "./app-sidebar";
import { rows } from "./review-examples";
import type { Navigation, Tree, Workspace } from "./navigation";

const projects: Workspace[] = [
  { id: "0", name: "Redpact", repos: [{ id: "0", known: true, name: "redpact" }] },
  { id: "1", name: "Web console", repos: [] },
];

function SidebarPreview({ trees }: { trees: Tree[] }) {
  const [project, setProject] = useState(projects[0]);
  const [tree, setTree] = useState<Tree | undefined>(trees[0]);
  const [page, setPage] = useState<Navigation["page"]>("Work");
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const items = project.id === "0" ? trees : [];
  return (
    <TooltipProvider>
      <SidebarProvider className="h-dvh overflow-hidden md:max-lg:[--sidebar-width:12rem]! lg:[--sidebar-width:15rem]!">
        <AppSidebar
          page={page}
          tree={tree}
          trees={items}
          navigate={(next, item) => {
            setPage(next);
            setTree(item ?? (next === "Inbox" ? items[0] : undefined));
          }}
          loading={false}
          projects={projects}
          project={project}
          onProject={(id) => {
            setProject(projects.find((p) => p.id === id) ?? projects[0]);
            setTree(id === "0" ? trees[0] : undefined);
            setPage("Work");
          }}
          dark={dark}
          onDark={(value) => {
            document.documentElement.classList.toggle("dark", value);
            setDark(value);
          }}
        />
        <div className="min-w-0 flex-1 bg-background">
          <header className="flex h-11 items-center gap-2 border-b px-3 text-muted-foreground">
            <MenuToggle />
            {page === "Git Graph" ? page : tree?.branch}
          </header>
        </div>
      </SidebarProvider>
    </TooltipProvider>
  );
}
const meta = {
  title: "Redpact/Sidebar",
  component: SidebarPreview,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen", controls: { disable: true }, docs: { story: { inline: false, height: "520px" } } },
  args: { trees: rows },
} satisfies Meta<typeof SidebarPreview>;
export default meta;
type Story = StoryObj<typeof meta>;
export const QueueByStatus: Story = {};
export const Empty: Story = { args: { trees: [] } };
