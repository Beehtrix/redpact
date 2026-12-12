import type { Meta, StoryObj } from "@storybook/react-vite";
import { Skeleton } from "@/components/ui/skeleton";

const meta = { title: "UI/Skeleton", component: Skeleton, tags: ["autodocs"], parameters: { layout: "centered" } } satisfies Meta<
  typeof Skeleton
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Worktree: Story = {
  render: () => (
    <div className="flex items-center gap-3" role="status" aria-label="Loading worktree">
      <Skeleton className="size-9 rounded-full" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-3 w-24" />
      </div>
    </div>
  ),
};
