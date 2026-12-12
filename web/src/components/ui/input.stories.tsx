import { Field, FieldLabel, FieldError } from "./field";
import { useId } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Input } from "@/components/ui/input";

const meta = {
  title: "UI/Input",
  component: Input,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  args: { "aria-label": "Branch", placeholder: "Search branches", className: "w-72 max-w-[85vw]" },
} satisfies Meta<typeof Input>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Filled: Story = { args: { defaultValue: "feat/run-history" } };
export const Disabled: Story = { args: { disabled: true } };
export const Invalid: Story = {
  args: { "aria-invalid": true, defaultValue: "feat/" },
  render: function InvalidField(args) {
    const id = useId();
    return (
      <Field data-invalid>
        <FieldLabel htmlFor={id}>Branch</FieldLabel>
        <Input {...args} id={id} aria-describedby={id + "-error"} />
        <FieldError id={id + "-error"}>Enter a branch name after the slash.</FieldError>
      </Field>
    );
  },
};
