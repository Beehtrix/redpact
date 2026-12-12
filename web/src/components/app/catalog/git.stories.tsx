import type { Meta, StoryObj } from "@storybook/react-vite";
import { GitGraph } from "../git-graph";
import { graph, read } from "./git-data";

const meta = { title: "Redpact/Git Graph/Graph", component: GitGraph, tags: ["autodocs"], args: { graph, read } } satisfies Meta<
  typeof GitGraph
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Branches: Story = {};
export const Selected: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Restore the selected run/ }));
  },
};
export const Truncated: Story = { args: { graph: { ...graph, truncated: true } } };
export const Empty: Story = { args: { graph: { ...graph, commits: [], branches: [] } } };
