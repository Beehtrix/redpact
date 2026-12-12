import type { Meta, StoryObj } from "@storybook/react-vite";
import { rows } from "./review-examples";
import { SidebarPreview } from "./sidebar-preview";
const meta = {
  title: "Redpact/Layout/Sidebar",
  component: SidebarPreview,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen", controls: { disable: true }, docs: { story: { inline: false, height: "520px" } } },
  args: { trees: rows },
} satisfies Meta<typeof SidebarPreview>;
export default meta;
type Story = StoryObj<typeof meta>;
export const QueueByStatus: Story = {};
export const Collapsed: Story = { args: { collapsed: true } };
export const MultipleRepositories: Story = {
  args: { trees: ["server", "web-console"].map((repo) => ({ ...rows[0], repo, repoId: repo, checkoutId: repo, title: rows[0].branch })) },
};
export const Empty: Story = { args: { trees: [] } };
