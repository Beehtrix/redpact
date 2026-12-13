import { ToolbarPreview } from "./components/app/toolbar-preview";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CircleCheck, CircleX, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export default {
  title: "UI/Overview",
  tags: ["!manifest"],
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export const Components: StoryObj = {
  render: () => (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 p-5 sm:p-10">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Redpact UI</h1>
        <p className="text-sm text-muted-foreground">Circle · Linear</p>
      </header>
      <section className="space-y-3">
        <h2 className="font-semibold">Worktree review</h2>
        <ToolbarPreview />
      </section>
      <Separator />
      <section className="flex flex-col gap-3">
        <h2 className="font-semibold">Actions</h2>
        <div className="flex flex-wrap items-center gap-2">
          <Button>Run tests</Button>
          <Button variant="outline">View changes</Button>
          <Button variant="destructive">Remove worktree</Button>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button size="icon" variant="ghost" aria-label="Refresh runs">
                  <RefreshCw aria-hidden="true" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Refresh runs</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </section>
      <Separator />
      <section className="flex flex-col gap-4">
        <h2 className="font-semibold">Filters</h2>
        <FieldGroup className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="branch-filter">Branch</FieldLabel>
            <Input id="branch-filter" placeholder="Search branches" />
          </Field>
          <Field>
            <FieldLabel htmlFor="run-state">Test result</FieldLabel>
            <Select defaultValue="all">
              <SelectTrigger className="w-full" id="run-state">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="all">All results</SelectItem>
                  <SelectItem value="passed">Passed</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <Field orientation="horizontal">
            <Checkbox id="include-merged" defaultChecked />
            <FieldLabel htmlFor="include-merged">Include merged worktrees</FieldLabel>
          </Field>
          <Field orientation="horizontal">
            <Switch id="show-timestamps" />
            <FieldLabel htmlFor="show-timestamps">Show timestamps</FieldLabel>
          </Field>
        </FieldGroup>
      </section>
      <Separator />
      <section className="flex flex-col gap-4">
        <h2 className="font-semibold">Run states</h2>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">Queued</Badge>
          <Badge variant="secondary">
            <Spinner aria-hidden="true" />
            Running
          </Badge>
          <Badge>
            <CircleCheck aria-hidden="true" />
            Passed
          </Badge>
          <Badge variant="destructive">
            <CircleX aria-hidden="true" />
            Failed
          </Badge>
        </div>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <Progress aria-label="Tests completed" value={75} />
          <span className="shrink-0 tabular-nums">3 of 4 tests complete</span>
        </div>
      </section>
    </main>
  ),
};
