import type { Meta, StoryObj } from "@storybook/react-vite";
import { Separator } from "@/components/ui/separator";

const meta = { title: "UI/Separator", component: Separator, tags: ["autodocs"], parameters: { layout: "centered" } } satisfies Meta<
  typeof Separator
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Horizontal: Story = {
  render: () => (
    <div className="flex w-64 flex-col gap-3">
      <span>Worktrees</span>
      <Separator />
      <span>Settings</span>
    </div>
  ),
};
export const Vertical: Story = {
  render: () => (
    <div className="flex h-5 items-center gap-3">
      <span>4 files</span>
      <Separator orientation="vertical" />
      <span>2 commits</span>
    </div>
  ),
};
