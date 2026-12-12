import type { Meta, StoryObj } from "@storybook/react-vite";
import { Spinner } from "@/components/ui/spinner";

const meta = { title: "UI/Spinner", component: Spinner, tags: ["autodocs"], parameters: { layout: "centered" } } satisfies Meta<
  typeof Spinner
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Loading: Story = { args: { "aria-label": "Loading worktrees" } };
export const Inline: Story = {
  render: () => (
    <span className="inline-flex items-center gap-2" role="status">
      <Spinner aria-hidden="true" />
      Running tests
    </span>
  ),
};
