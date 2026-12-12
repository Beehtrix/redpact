import type { Meta, StoryObj } from "@storybook/react-vite";
import { DiffPreview } from "./diff-preview";

const meta = {
  title: "Redpact/Worktree/Diff",
  component: DiffPreview,
  parameters: { layout: "fullscreen" },
  render: (args) => <DiffPreview key={args.state} {...args} />,
} satisfies Meta<typeof DiffPreview>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Changes: Story = {};
export const PartlyReviewed: Story = { args: { state: "reviewed" } };
export const Truncated: Story = { args: { state: "truncated" } };
export const Unavailable: Story = { args: { state: "unavailable" } };
export const Empty: Story = { args: { state: "empty" } };
export const Loading: Story = { args: { state: "loading" } };
export const Failed: Story = { args: { state: "failed" } };
