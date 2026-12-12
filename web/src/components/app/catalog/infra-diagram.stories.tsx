import type { Meta, StoryObj } from "@storybook/react-vite";
import { Diagram } from "./infra";
const meta = {
  title: "Redpact/Infrastructure/Diagram",
  component: Diagram,
  tags: ["autodocs"],
  args: { root: "api", dependencies: ["postgres", "redis"] },
} satisfies Meta<typeof Diagram>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Empty: Story = { args: { root: undefined, dependencies: [] } };
