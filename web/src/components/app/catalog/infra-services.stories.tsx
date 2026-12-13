import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Services } from "./infra";
const meta = {
  title: "Redpact/Infrastructure/Services",
  component: Services,
  tags: ["autodocs"],
  args: {
    services: [
      { name: "api", repo: "redpact", state: "ready", uses: ["postgres", "redis"], detail: "" },
      { name: "postgres", image: "postgres:17", state: "ready", uses: [], detail: "" },
      { name: "redis", image: "redis:7", state: "starting", uses: [], detail: "Waiting for a health check" },
    ],
  },
} satisfies Meta<typeof Services>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Empty: Story = { args: { services: [] } };
export const Down: Story = {
  args: { services: [{ name: "postgres", image: "postgres:17", state: "down", uses: [], detail: "Container stopped" }] },
};
export const DockerUnavailable: Story = {
  render: function Retry(args) {
    const [offline, setOffline] = useState(true);
    return <Services {...args} offline={offline} onRetry={() => setOffline(false)} />;
  },
};
