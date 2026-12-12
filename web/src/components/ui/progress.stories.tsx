import type { Meta, StoryObj } from "@storybook/react-vite";
import { Progress } from "@/components/ui/progress";

const meta = {
  title: "UI/Progress",
  component: Progress,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  args: { "aria-label": "Tests completed", className: "w-64 max-w-[85vw]" },
  argTypes: { value: { control: { type: "range", min: 0, max: 100 } } },
} satisfies Meta<typeof Progress>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Running: Story = { args: { value: 75 } };
export const Complete: Story = { args: { value: 100 } };
export const Queued: Story = { args: { value: 0 } };
