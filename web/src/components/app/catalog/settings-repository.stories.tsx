import type { Meta, StoryObj } from "@storybook/react-vite";
import { Repository } from "./settings";
const meta = {
  title: "Redpact/Settings/Repository",
  component: Repository,
  tags: ["autodocs"],
  args: { name: "redpact", path: "/projects/redpact", base: "main", remote: "origin" },
} satisfies Meta<typeof Repository>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const AskBeforePush: Story = { args: { remote: undefined } };
