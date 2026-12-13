import type { Meta, StoryObj } from "@storybook/react-vite";
import { Diagram } from "./infra";
import { diagramUrl } from "./diagram-example";
const meta = {
  title: "Redpact/Infrastructure/Diagram",
  component: Diagram,
  decorators: [
    (Story) => (
      <div className="h-[80dvh]">
        <Story />
      </div>
    ),
  ],
  tags: ["autodocs"],
  args: { url: diagramUrl },
} satisfies Meta<typeof Diagram>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Empty: Story = { args: { url: undefined } };
