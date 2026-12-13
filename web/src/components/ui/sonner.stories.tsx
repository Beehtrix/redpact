import type { Meta, StoryObj } from "@storybook/react-vite";
import { toast } from "sonner";
import { Toaster } from "./sonner";
import { Button } from "./button";

const meta = { title: "UI/Toast", component: Toaster, tags: ["autodocs"], parameters: { layout: "centered" } } satisfies Meta<
  typeof Toaster
>;
export default meta;
export const Actions: StoryObj<typeof meta> = {
  render: () => (
    <div className="flex gap-2">
      <Button variant="outline" onClick={() => toast.success("Branch name copied.")}>
        Show success
      </Button>
      <Button variant="outline" onClick={() => toast.error("Couldn’t copy the branch name.")}>
        Show error
      </Button>
      <Toaster />
    </div>
  ),
};
