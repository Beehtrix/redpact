import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { WorktreeList } from "./worktree-list";
import { items } from "./examples";

const meta = {
  title: "Redpact/Worktree list",
  component: WorktreeList,
  tags: ["autodocs"],
  args: { items, selectedId: "history", onSelect: fn() },
} satisfies Meta<typeof WorktreeList>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Selected: Story = {};
export const Empty: Story = { args: { items: [], selectedId: null } };
