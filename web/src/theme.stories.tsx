import type { Meta, StoryObj } from "@storybook/react-vite";
import { GitBranch } from "lucide-react";
import { Button } from "./components/ui/button";

const surfaces = [
  "background",
  "sidebar",
  "card",
  "popover",
  "border",
  "foreground",
  "primary",
  "primary-hover",
  "accent",
  "accent-foreground",
  "muted-foreground",
  "destructive",
];

function Workspace() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-10 px-4 py-10">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Redpact</h1>
        <p className="text-sm text-muted-foreground">Circle · Linear · Inter</p>
      </header>
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium">Worktree actions</h2>
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border bg-card p-4 text-card-foreground">
          <div className="flex items-center gap-2 rounded-md bg-accent px-2 py-1 text-accent-foreground">
            <GitBranch aria-hidden="true" className="size-4" />
            <code className="text-sm">feat/storybook</code>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" className="rounded-full">
              Merge
            </Button>
            <Button size="sm" className="rounded-full" variant="outline">
              Agent
            </Button>
          </div>
        </div>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium">Theme tokens</h2>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {surfaces.map((name) => (
            <li key={name} className="flex flex-col gap-2">
              <div className="h-16 rounded-lg border" style={{ backgroundColor: "var(--" + name + ")" }} />
              <code className="text-xs">--{name}</code>
            </li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium">Action sizes</h2>
        <div className="flex flex-wrap items-end gap-5">
          {(["xs", "sm", "default", "lg"] as const).map((size) => (
            <div className="flex flex-col items-center gap-2" key={size}>
              <Button size={size}>Run tests</Button>
              <code className="text-xs">{size}</code>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

export default { title: "Foundations/Theme", tags: ["!manifest"], parameters: { layout: "fullscreen" } } satisfies Meta;
export const Overview: StoryObj = { render: () => <Workspace /> };
