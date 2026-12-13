import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "@/components/ui/badge";

const meta = { title: "UI/Badge", component: Badge, tags: ["autodocs"], parameters: { layout: "centered" } } satisfies Meta<typeof Badge>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Ready: Story = { args: { variant: "success", children: "Ready" } };
export const Running: Story = { args: { variant: "secondary", children: "Running" } };
export const Blocked: Story = { args: { variant: "destructive", children: "Blocked" } };
export const Draft: Story = { args: { variant: "outline", children: "Draft" } };
