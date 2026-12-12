import type { Meta, StoryObj } from "@storybook/react-vite";
import { Select, SelectGroup, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";

const meta = {
  title: "UI/Select",
  component: Select,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  render: (args) => (
    <Select {...args}>
      <SelectTrigger aria-label="Base branch" className="w-56">
        <SelectValue placeholder="Choose a base branch" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectItem value="main">main</SelectItem>
          <SelectItem value="develop">develop</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  ),
} satisfies Meta<typeof Select>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Selected: Story = { args: { defaultValue: "main" } };
export const Disabled: Story = { args: { disabled: true } };
