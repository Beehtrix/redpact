import type { Meta, StoryObj } from "@storybook/react-vite";
import { General } from "./settings";
const meta = { title: "Redpact/Settings/General", component: General, tags: ["autodocs"], args: {} } satisfies Meta<typeof General>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const DefaultLayout: Story = { args: { customLayout: false } };
