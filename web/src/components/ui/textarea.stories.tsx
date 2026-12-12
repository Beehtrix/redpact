import { Field, FieldLabel, FieldError } from "./field";
import { useId } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Textarea } from "@/components/ui/textarea";

const meta = {
  title: "UI/Textarea",
  component: Textarea,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  args: { "aria-label": "Review comment", placeholder: "Write a review comment", className: "w-72 max-w-[85vw]" },
} satisfies Meta<typeof Textarea>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Filled: Story = { args: { defaultValue: "Preserve the selected branch on reload." } };
export const Disabled: Story = { args: { disabled: true } };
export const Invalid: Story = {
  args: { "aria-invalid": true, defaultValue: "" },
  render: function InvalidField(args) {
    const id = useId();
    return (
      <Field data-invalid>
        <FieldLabel htmlFor={id}>Review comment</FieldLabel>
        <Textarea {...args} id={id} aria-describedby={id + "-error"} />
        <FieldError id={id + "-error"}>Enter a comment before sending.</FieldError>
      </Field>
    );
  },
};
