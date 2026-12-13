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
      <AlertTitle>2 of 4 checks ran</AlertTitle>
      <AlertDescription>This run only covered Unit tests and Web.</AlertDescription>
    </Alert>
  ),
};
export const Failure: Story = {
  render: () => (
    <Alert variant="destructive">
      <CircleX />
      <AlertTitle>Web failed on this branch</AlertTitle>
      <AlertDescription>The same check passed on main.</AlertDescription>
    </Alert>
  ),
};
