import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileViewer } from "../git-graph";
import { graph, read } from "./git-data";

const meta = {
  title: "Redpact/Git Graph/FileViewer",
  component: FileViewer,
  tags: ["autodocs"],
  args: { path: "repos/demo/commits/" + graph.commits[0].sha, read },
} satisfies Meta<typeof FileViewer>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Source: Story = {};
export const Empty: Story = { args: { read: async () => ({ paths: [] }) } };
export const Unavailable: Story = {
  args: {
    read: async (path) => {
      if (path.endsWith("/tree")) {
        return { paths: ["logo.png"] };
      }
      throw new Error("Binary");
    },
  },
};
