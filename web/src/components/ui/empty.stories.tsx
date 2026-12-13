import type { Meta, StoryObj } from "@storybook/react-vite";
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { History } from "lucide-react";
const meta = { title: "UI/Empty", component: Empty, tags: ["autodocs"], parameters: { layout: "centered" } } satisfies Meta<typeof Empty>;
export default meta;
type Story = StoryObj<typeof meta>;
export const NoRuns: Story = {
  render: () => (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <History aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>No test runs yet</EmptyTitle>
      </EmptyHeader>
    </Empty>
  ),
};
