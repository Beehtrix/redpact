import { useId } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Switch } from "@/components/ui/switch";
import { Field, FieldLabel } from "./field";
const meta = {
  title: "UI/Switch",
  component: Switch,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  render: function Control(args) {
    const id = useId();
    return (
      <Field orientation="horizontal" data-disabled={args.disabled}>
        <Switch {...args} id={id} />
        <FieldLabel htmlFor={id}>Show timestamps</FieldLabel>
      </Field>
    );
  },
} satisfies Meta<typeof Switch>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Checked: Story = { args: { defaultChecked: true } };
export const Disabled: Story = { args: { disabled: true } };
export const Small: Story = { args: { size: "sm" } };
