import type { Meta, StoryObj } from "@storybook/react-vite";
import { Label } from "@/components/ui/label";
import { Input } from "./input";
const meta = { title: "UI/Label", component: Label, tags: ["autodocs"], parameters: { layout: "centered" } } satisfies Meta<typeof Label>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Branch: Story = {
  render: () => (
    <Label>
      Base branch
      <Input defaultValue="main" />
    </Label>
  ),
};
