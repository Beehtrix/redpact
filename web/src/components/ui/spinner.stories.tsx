import type { Meta, StoryObj } from "@storybook/react-vite";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "./button";
const meta = { title: "UI/Spinner", component: Spinner, tags: ["autodocs"], parameters: { layout: "centered" } } satisfies Meta<
  typeof Spinner
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Loading: Story = { args: { "aria-label": "Loading worktrees" } };
export const Inline: Story = {
  render: () => (
    <Button disabled>
      <Spinner aria-hidden="true" data-icon="inline-start" />
      Running tests
    </Button>
  ),
};
