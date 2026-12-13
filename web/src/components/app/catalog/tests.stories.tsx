import type { Meta, StoryObj } from "@storybook/react-vite";
import { TestsPreview } from "./tests-preview";

const meta = {
  title: "Redpact/Worktree/Tests",
  component: TestsPreview,
  parameters: { layout: "fullscreen" },
  render: (args) => <TestsPreview key={args.state} {...args} />,
} satisfies Meta<typeof TestsPreview>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Passed: Story = {};
export const NewFailure: Story = { args: { state: "failed" } };
export const Running: Story = { args: { state: "running" } };
export const RunHistory: Story = { args: { state: "history" } };
export const Configured: Story = { args: { state: "configured" } };
export const Empty: Story = { args: { state: "empty" } };
export const Loading: Story = { args: { state: "loading" } };
export const LoadError: Story = { args: { state: "error" } };
