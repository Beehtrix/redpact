import type { Meta, StoryObj } from "@storybook/react-vite";
import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "./sheet";
import { Button } from "./button";
export default { title: "UI/Sheet", component: Sheet, tags: ["autodocs"], parameters: { layout: "centered" } } satisfies Meta<typeof Sheet>;
export const Left: StoryObj<typeof Sheet> = {
  render: () => (
    <Sheet>
      <SheetTrigger asChild>
        <Button>Open navigation</Button>
      </SheetTrigger>
      <SheetContent side="left">
        <SheetHeader>
          <SheetTitle>Worktrees</SheetTitle>
          <SheetDescription>No worktrees yet</SheetDescription>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  ),
};
