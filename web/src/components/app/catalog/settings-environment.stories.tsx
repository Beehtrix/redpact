import type { Meta, StoryObj } from "@storybook/react-vite";
import { Environment } from "./settings";
const meta = {
  title: "Redpact/Settings/Environment",
  component: Environment,
  tags: ["autodocs"],
  args: { names: ["DATABASE_URL", "REDIS_URL"], image: "redpact-dev:go1.26.5-node24" },
} satisfies Meta<typeof Environment>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Host: Story = { args: { names: [], image: undefined } };
