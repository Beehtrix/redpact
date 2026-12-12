import type { Meta, StoryObj } from "@storybook/react-vite";
import { Setup } from "./onboarding";
const meta = {
  title: "Redpact/Onboarding/Setup",
  component: Setup,
  tags: ["autodocs"],
  args: {
    tests: [
      { name: "unit", command: "go test ./...", result: "passed", exitCode: 0, logTail: "" },
      { name: "web", command: "npm run check", result: "failed", exitCode: 1, logTail: "Missing script: check" },
    ],
  },
} satisfies Meta<typeof Setup>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const ExistingSettings: Story = { args: { existing: true } };
export const Passing: Story = { args: { tests: [{ name: "unit", command: "go test ./...", result: "passed", exitCode: 0, logTail: "" }] } };

export const Broken: Story = {
  args: { tests: [{ name: "web", command: "npm run check", result: "runner_failed", exitCode: 127, logTail: "npm not found" }] },
};
