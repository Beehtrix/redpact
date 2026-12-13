import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { MergeButton } from "../review-toolbar";

function MergePreview({
  disabled,
  merging,
  base,
  error,
}: {
  error?: "conflict" | "failed";
  disabled: boolean;
  merging: boolean;
  base: string;
}) {
  const [requested, setRequested] = useState(false);
  if (error && !requested) {
    return (
      <div className="flex max-w-sm flex-col items-end gap-3">
        <Alert variant="destructive">
          <AlertTitle>{error === "conflict" ? "Merge conflict" : "Merge failed"}</AlertTitle>
          <AlertDescription>
            {error === "conflict" ? "Both branches changed web/src/history.ts." : "The merge agent stopped before updating " + base + "."}
          </AlertDescription>
        </Alert>
        <Button size="sm" className="rounded-full" onClick={() => setRequested(true)}>
          Retry merge
        </Button>
      </div>
    );
  }
  return <MergeButton disabled={disabled} merging={requested || merging} base={base} onMerge={() => setRequested(true)} />;
}

const meta = {
  title: "Redpact/Worktree/Merge",
  component: MergePreview,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  args: { disabled: false, merging: false, base: "main" },
} satisfies Meta<typeof MergePreview>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Ready: Story = {};
export const Blocked: Story = { args: { disabled: true } };
export const Merging: Story = { args: { merging: true } };
export const Conflict: Story = { args: { error: "conflict" } };
export const Failed: Story = { args: { error: "failed" } };
