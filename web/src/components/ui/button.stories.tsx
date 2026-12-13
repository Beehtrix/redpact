import type { Meta, StoryObj } from "@storybook/react-vite";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

const meta = {
  title: "UI/Button",
  component: Button,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  args: { children: "Run tests", variant: "default", size: "default", disabled: false },
  argTypes: {
    variant: { control: "select", options: ["default", "secondary", "outline", "ghost", "destructive", "link"] },
    size: { control: "select", options: ["xs", "sm", "default", "lg", "icon-xs", "icon-sm", "icon", "icon-lg"] },
    asChild: { control: false },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Choose a variant and size for a text action. */
export const Playground: Story = {};

/** Use the full-run label only when every default test will run. */
export const FullRun: Story = { args: { children: "Run all tests" } };
export const Selection: Story = { args: { children: "Run selected tests" } };
export const SingleTest: Story = { args: { children: "Run test" } };

/** Keep the action disabled while the run is in progress. */
export const Running: Story = {
  args: { disabled: true, "aria-busy": true, children: "Running tests" },
};

/** Supply an accessible name for actions without visible text. */
export const Refresh: Story = {
  args: { variant: "outline", size: "icon-sm", "aria-label": "Refresh runs", children: <RefreshCw aria-hidden="true" /> },
};

export const Remove: Story = { args: { variant: "destructive", children: "Remove worktree" } };
