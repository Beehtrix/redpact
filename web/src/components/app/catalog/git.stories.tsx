import type { Meta, StoryObj } from "@storybook/react-vite";
import { GitGraph } from "../git-graph";
import { graph, read } from "./git-data";

const meta = {
  title: "Redpact/Git Graph/Graph",
  component: GitGraph,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div className="h-dvh">
        <Story />
      </div>
    ),
  ],
  tags: ["autodocs"],
  args: { graph, read },
} satisfies Meta<typeof GitGraph>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Branches: Story = {};
export const Selected: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Isolate the worktree cache/ }));
  },
};
export const Truncated: Story = { args: { graph: { ...graph, truncated: true } } };
export const Empty: Story = { args: { graph: { ...graph, commits: [], branches: [] } } };

export const Changes: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("tab", { name: "Changes" }));
    await canvas.findByRole("button", { name: "web/src/history.ts", pressed: true });
  },
};

const parallel = [
  "feat/run-history",
  "fix/cache",
  "feat/keyboard-navigation",
  "docs/setup",
  "refactor/checkout",
  "feat/log-viewer",
  "fix/retry",
  "chore/dependencies",
];
export const ParallelBranches: Story = {
  args: {
    graph: {
      ...graph,
      commits: graph.commits.map((commit, index) =>
        index < parallel.length ? { ...commit, parents: [graph.commits[parallel.length].sha] } : commit,
      ),
      branches: parallel.map((name, index) => ({ name, sha: graph.commits[index].sha, remote: false, checkoutId: null })),
    },
  },
};
