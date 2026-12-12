import { useId } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "./field";
const meta = {
  title: "UI/Checkbox",
  component: Checkbox,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  render: function Control(args) {
    const id = useId();
    return (
      <Field orientation="horizontal" data-disabled={args.disabled}>
        <Checkbox {...args} id={id} />
        <FieldLabel htmlFor={id}>Include merged worktrees</FieldLabel>
      </Field>
    );
  },
} satisfies Meta<typeof Checkbox>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Checked: Story = { args: { defaultChecked: true } };
export const Disabled: Story = { args: { disabled: true } };
export const Mixed: Story = { args: { defaultChecked: "indeterminate" } };
