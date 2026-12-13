import type { Meta, StoryObj } from "@storybook/react-vite";
import { CommitHistory } from "./commit-history";
import { ready } from "./examples";

const meta = { title: "Redpact/Commit history", component: CommitHistory, tags: ["autodocs"] } satisfies Meta<typeof CommitHistory>;
export default meta;
type Story = StoryObj<typeof meta>;
export const History: Story = { args: { commits: ready.commits } };
export const Empty: Story = { args: { commits: [] } };
