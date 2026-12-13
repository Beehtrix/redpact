import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { PageHeader } from "../page-header";
import { SidebarPreview } from "../sidebar-preview";
import { rows } from "../review-examples";

const repos = ["redpact", "web-console"].map((name) => ({ id: name, name, known: true }));
function Preview({ title, context }: { title: string; context?: string }) {
  const [repo, setRepo] = useState(repos[0].id);

  return (
    <SidebarPreview trees={rows} collapsed>
      <PageHeader
        title={title}
        context={context}
        repos={repos}
        repoId={repo}
        onRepository={title === "Git Graph" ? setRepo : undefined}
        onRefresh={context ? undefined : () => toast.success("Refreshed.")}
      />
      <Toaster />
    </SidebarPreview>
  );
}
const meta = {
  title: "Redpact/Layout/PageHeader",
  component: Preview,
  parameters: { layout: "fullscreen" },
  args: { title: "Git Graph" },
} satisfies Meta<typeof Preview>;
export default meta;
type Story = StoryObj<typeof meta>;
export const GitGraph: Story = {};
export const Infrastructure: Story = { args: { title: "Infrastructure" } };
export const Setup: Story = { args: { title: "Set up", context: "redpact / main" } };
