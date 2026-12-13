import type { Meta, StoryObj } from "@storybook/react-vite";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

const meta = {
  title: "UI/Card",
  component: Card,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  render: (args) => (
    <Card {...args}>
      <CardHeader>
        <CardTitle>Run history</CardTitle>
        <CardDescription>feat/run-history</CardDescription>
      </CardHeader>
      <CardContent>4 checks passed in 14.36 s</CardContent>
    </Card>
  ),
} satisfies Meta<typeof Card>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = { args: { size: "default" } };
export const Compact: Story = { args: { size: "sm" } };
