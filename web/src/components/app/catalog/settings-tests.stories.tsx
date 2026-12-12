import type { Meta, StoryObj } from "@storybook/react-vite";
import { Tests } from "./settings";
const meta = {
  title: "Redpact/Settings/Tests",
  component: Tests,
  tags: ["autodocs"],
  args: {
    repositories: {
      redpact: [
        { name: "unit", command: "go test ./...", timeout: "5m", uses: ["postgres"] },
        { name: "vet", command: "go vet ./..." },
      ],
      web: [{ name: "check", command: "npm run check" }],
    },
  },
} satisfies Meta<typeof Tests>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Empty: Story = { args: { repositories: { redpact: [] } } };
