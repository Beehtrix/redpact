import type { Meta, StoryObj } from "@storybook/react-vite";
import { CommitDetail } from "../git-graph";
import { graph, read } from "./git-data";

const meta = {
  title: "Redpact/Git Graph/CommitDetail",
  component: CommitDetail,
  tags: ["autodocs"],
  args: { repoId: graph.repoId, commit: graph.commits[0], read },
} satisfies Meta<typeof CommitDetail>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Commit: Story = {};
export const Changes: Story = { args: { initial: "Changes" } };
export const FileTree: Story = { args: { initial: "File tree" } };
export const Unavailable: Story = {
  args: {
    initial: "Changes",
    read: async () => {
      throw new Error("Offline");
    },
  },
};
