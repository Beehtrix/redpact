import { useState } from "react";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { ReviewToolbar } from "./review-toolbar";

export function ToolbarPreview({
  disabled = false,
  merging = false,
  chat = false,
}: {
  disabled?: boolean;
  merging?: boolean;
  chat?: boolean;
}) {
  const [requested, setRequested] = useState(false);
  const [open, setOpen] = useState(chat);
  return (
    <Tabs defaultValue="Overview" className="rounded-lg border bg-background">
      <ReviewToolbar
        base="main"
        disabled={disabled}
        merging={merging || requested}
        chat={open}
        onMerge={() => setRequested(true)}
        onAgent={() => setOpen(!open)}
      />
      <div className="flex items-center justify-between gap-2 border-t px-4 py-3 text-muted-foreground">
        <TabsContent value="Overview">Keep the selected run after refresh</TabsContent>
        <TabsContent value="Diff">8 files changed</TabsContent>
        <TabsContent value="Tests">4 checks passed</TabsContent>
        {open && <span>Ask Agent</span>}
      </div>
    </Tabs>
  );
}
