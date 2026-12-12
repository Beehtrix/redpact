import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Reviews } from "./reviews";
import { rows } from "./review-examples";
import type { Tree } from "./navigation";

function Queue({ trees }: { trees: Tree[] }) {
  const [selected, select] = useState(trees[0]);
  return (
    <div className="w-60 rounded-lg bg-sidebar p-3">
      <Reviews trees={trees} selected={selected} select={select} />
    </div>
  );
}
const meta = {
  title: "Redpact/Reviews",
  component: Reviews,
  tags: ["autodocs"],
  parameters: { layout: "centered", controls: { disable: true } },
  args: { trees: rows, select: () => {} },
  render: ({ trees }) => <Queue trees={trees} />,
} satisfies Meta<typeof Reviews>;
export default meta;
type Story = StoryObj<typeof meta>;
export const QueueByStatus: Story = {};
export const Empty: Story = { args: { trees: [] } };
