import type { Meta, StoryObj } from "@storybook/react-vite";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { InfoIcon, CircleX } from "lucide-react";
const meta = { title: "UI/Alert", component: Alert, tags: ["autodocs"], parameters: { layout: "centered" } } satisfies Meta<typeof Alert>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Info: Story = {
  render: () => (
    <Alert>
      <InfoIcon />
      <AlertTitle>Partial run</AlertTitle>
      <AlertDescription>Two of four checks ran.</AlertDescription>
    </Alert>
  ),
};
export const Failure: Story = {
  render: () => (
    <Alert variant="destructive">
      <CircleX />
      <AlertTitle>New failure</AlertTitle>
      <AlertDescription>Web passed on main and failed here.</AlertDescription>
    </Alert>
  ),
};
