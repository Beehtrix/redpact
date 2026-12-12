import type { Meta, StoryObj } from "@storybook/react-vite";
import { TestResults } from "./test-results";
import { ready, blocked, running } from "./examples";

const meta = { title: "Redpact/Test results", component: TestResults, tags: ["autodocs"] } satisfies Meta<typeof TestResults>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Passed: Story = { args: { tests: ready.tests } };
export const NewFailure: Story = { args: { tests: blocked.tests } };
export const Running: Story = { args: { tests: running.tests } };
export const Empty: Story = { args: { tests: [] } };
