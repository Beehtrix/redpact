import type { Meta, StoryObj } from "@storybook/react-vite";
import { GetStarted } from "./onboarding";
const meta = {
  title: "Redpact/Onboarding/GetStarted",
  component: GetStarted,
  tags: ["autodocs"],
  args: { tests: [{ name: "unit", command: "go test ./...", result: "passed", exitCode: 0, logTail: "" }] },
} satisfies Meta<typeof GetStarted>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const DockerUnavailable: Story = { args: { dockerAvailable: false } };
