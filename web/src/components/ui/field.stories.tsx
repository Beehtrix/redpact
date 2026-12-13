import type { Meta, StoryObj } from "@storybook/react-vite";
import { Field, FieldGroup, FieldLabel, FieldDescription, FieldError } from "@/components/ui/field";
import { Input } from "./input";
const meta = { title: "UI/Field", component: Field, tags: ["autodocs"], parameters: { layout: "centered" } } satisfies Meta<typeof Field>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Repository: Story = {
  render: () => (
    <FieldGroup>
      <Field>
        <FieldLabel htmlFor="repository">Repository path</FieldLabel>
        <Input id="repository" aria-describedby="repo-description" placeholder="/projects/redpact" />
        <FieldDescription id="repo-description">The local folder for this repository</FieldDescription>
      </Field>
    </FieldGroup>
  ),
};
export const Invalid: Story = {
  render: () => (
    <FieldGroup>
      <Field data-invalid>
        <FieldLabel htmlFor="base">Base branch</FieldLabel>
        <Input id="base" aria-invalid aria-describedby="branch-error" defaultValue="origin/unknown" />
        <FieldError id="branch-error">This repository has no branch named origin/unknown.</FieldError>
      </Field>
    </FieldGroup>
  ),
};
