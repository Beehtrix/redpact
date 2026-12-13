import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ReviewSummary } from "./review-summary";
import { ready, blocked } from "./examples";

const meta = { title: "Redpact/Review summary", component: ReviewSummary, tags: ["autodocs"] } satisfies Meta<typeof ReviewSummary>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Ready: Story = { args: { report: ready.report, onMerge: fn() } };
export const Blocked: Story = { args: { report: blocked.report } };
export const Merging: Story = { args: { report: { ...ready.report, state: "merging" } } };
export const Merged: Story = { args: { report: { ...ready.report, state: "merged" } } };
