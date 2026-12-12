import { useState, type ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileDiff } from "./file-diff";

function Preview(args: ComponentProps<typeof FileDiff>) {
  const [reviewed, setReviewed] = useState(false);
  return <FileDiff {...args} reviewed={reviewed} onReview={setReviewed} />;
}
const path = "web/src/run-list.tsx";
const meta = {
  title: "Redpact/File diff",
  component: FileDiff,
  tags: ["autodocs"],
  args: { initial: true, file: { path, status: "modified", old: ["const run = runs[0]"], new: ["const run = selected ?? runs[0]"] } },
  render: (args) => <Preview key={args.file.path + args.initial} {...args} />,
  parameters: { controls: { include: ["initial", "file", "stat"] } },
} satisfies Meta<typeof FileDiff>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Modified: Story = { args: { stat: { path, insertions: 1, deletions: 1 } } };
export const Added: Story = {
  args: {
    file: { path: "web/src/run.ts", status: "added", old: null, new: ["export function currentRun(runs) {", "  return runs[0]", "}"] },
  },
};
export const Unavailable: Story = { args: { file: { path: "assets/preview.png", status: "modified", old: null, new: null } } };
