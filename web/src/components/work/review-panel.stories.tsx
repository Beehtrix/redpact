import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WorktreeList } from "./worktree-list";
import { ReviewPanel } from "./review-panel";
import { examples, items, ready, blocked, running } from "./examples";

const meta = {
  title: "Redpact/Review",
  component: ReviewPanel,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div className="mx-auto max-w-5xl p-4 sm:p-8">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ReviewPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

function Workspace() {
  const [selected, setSelected] = useState(ready.report.checkoutId);
  const [merging, setMerging] = useState<string>();
  const current = examples.find((example) => example.report.checkoutId === selected) ?? ready;
  return (
    <main className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold tracking-tight">Worktrees</h1>
      <div className="grid items-start gap-5 md:grid-cols-[19rem_minmax(0,1fr)]">
        <Card size="sm">
          <CardHeader>
            <CardTitle>redpact</CardTitle>
          </CardHeader>
          <CardContent>
            <WorktreeList items={items} selectedId={selected} onSelect={setSelected} />
          </CardContent>
        </Card>
        <ReviewPanel
          {...current}
          report={merging === selected ? { ...current.report, state: "merging" } : current.report}
          onMerge={current === ready ? setMerging : undefined}
        />
      </div>
    </main>
  );
}

/** Switch checkouts and inspect evidence. Merge changes only this preview's local state. */
export const WorkspacePreview: Story = {
  args: ready,
  render: () => <Workspace />,
  tags: ["!manifest"],
  parameters: { controls: { disable: true } },
};
export const InReview: Story = { args: ready };
export const NewFailure: Story = { args: blocked };
export const InProgress: Story = { args: running };
export const FailureOnBase: Story = {
  args: { ...ready, tests: [{ ...blocked.tests[0], state: "broken_on_base", base: { result: "failed", exitCode: 1 } }] },
};
export const Stale: Story = {
  args: { ...ready, report: { ...ready.report, facts: { ...ready.report.facts, verdict: { state: "stale", reasons: ["base_moved"] } } } },
};
export const Partial: Story = {
  args: {
    ...ready,
    tests: ready.tests.slice(0, 1),
    report: { ...ready.report, facts: { ...ready.report.facts, verdict: { state: "unverified", reasons: ["partial"] } } },
  },
};
