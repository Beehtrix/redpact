import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { WorktreeHeader } from "../worktree-header";
import { rows } from "../review-examples";
import { SidebarPreview } from "../sidebar-preview";

function Preview({ status, index = 0 }: { status: string; index?: number }) {
  return (
    <SidebarPreview trees={rows} collapsed>
      <WorktreeHeader
        tree={rows[index]}
        files={{ insertions: 146, deletions: 32 }}
        status={status}
        busy={status === "Merging…"}
        running={status === "Tests running"}
        canRemove={false}
        runAll={() => toast.success("Full test run requested.")}
        onHistory={() => toast.success("Run history selected.")}
        onCopy={(_, text) => toast.success(text)}
        onReveal={() => toast.success("Folder requested.")}
        onRemove={() => toast.success("Removed.")}
      />
      <Toaster />
    </SidebarPreview>
  );
}
const meta = {
  title: "Redpact/Worktree/Header",
  component: Preview,
  parameters: { layout: "fullscreen" },
  args: { status: "Ready" },
} satisfies Meta<typeof Preview>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Ready: Story = {};
export const Blocked: Story = { args: { status: "Blocked", index: 1 } };
export const Running: Story = { args: { status: "Tests running", index: 2 } };
export const Merging: Story = { args: { status: "Merging…" } };
export const MergeFailed: Story = { args: { status: "Merge failed", index: 1 } };
