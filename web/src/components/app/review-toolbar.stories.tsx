import type { Meta, StoryObj } from "@storybook/react-vite";
import { ToolbarPreview } from "./toolbar-preview";

const meta = {
  title: "Redpact/Worktree/Toolbar",
  component: ToolbarPreview,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: { disabled: false, merging: false, chat: false },
  render: (args) => <ToolbarPreview key={String(args.chat)} {...args} />,
} satisfies Meta<typeof ToolbarPreview>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Ready: Story = {};
export const Blocked: Story = { args: { disabled: true } };
export const Merging: Story = { args: { merging: true } };
