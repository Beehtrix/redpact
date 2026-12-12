import type { Meta, StoryObj } from "@storybook/react-vite";
import { AgentRuns } from "./agent-runs";
import { ready, running } from "./examples";

const meta = { title: "Redpact/Agent runs", component: AgentRuns, tags: ["autodocs"] } satisfies Meta<typeof AgentRuns>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Activity: Story = {
  args: { agents: [...running.agents, ...ready.agents, { id: "merge", role: "merge", cli: "codex", state: "failed", exitCode: 1 }] },
};
export const Empty: Story = { args: { agents: [] } };
