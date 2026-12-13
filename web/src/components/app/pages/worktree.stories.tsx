import { longReport } from "./long-report";
import { page, type Story, demo } from "./preview";
import { rows } from "../review-examples";

export default { ...page, title: "Pages/Worktree" };

export const Overview: Story = { args: demo.args };
export const Diff: Story = {
  args: demo.args,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole("tab", { name: "Diff" }));
    await canvas.findByRole("searchbox", { name: "Filter files" });
  },
};
export const Tests: Story = {
  args: demo.args,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole("tab", { name: "Tests" }));
    await canvas.findByText("go test ./...");
  },
};
export const AgentChat: Story = {
  args: demo.args,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole("button", { name: "Agent" }));
    await canvas.findByRole("textbox", { name: "Question" });
  },
};
export const Blocked: Story = { args: { ...demo.args, initialCheckout: "cache" } };
const matchingPaths = ["billing", "profile"].map((folder) => "packages/workspace/src/components/" + folder + "/index.ts");
export const DesktopReview: Story = {
  args: {
    ...demo.args,
    read: async (path, signal) => {
      if (path.startsWith("projects/0/inbox")) {
        return {
          rows: [{ ...rows[0], files: matchingPaths.map((name) => ({ path: name, insertions: 1, deletions: 1 })) }, ...rows.slice(1)],
        };
      }
      if (path === "checkouts/history/changes") {
        return {
          files: matchingPaths.map((name) => ({
            path: name,
            status: "modified",
            old: ["export { defaults } from './config'"],
            new: ["export { defaults, options } from './config'"],
          })),
        };
      }
      const value = await demo.args!.read!(path, signal);
      if (path === "reports/history") {
        const view = value as { facts: object };
        return { ...view, facts: { ...view.facts, files: { changed: 2, insertions: 2, deletions: 2 } } };
      }
      return value;
    },
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole("button", { name: "Agent" }));
    await userEvent.click(await canvas.findByRole("tab", { name: "Diff" }));
    await canvas.findByRole("navigation", { name: "Changed files" });
  },
};

const description = `
<style>
.flow { display:flex; align-items:center; gap:12px; padding:18px; background:var(--rp-soft); border-radius:10px; margin:16px 0; font-size:14px }
.step { flex:1; min-width:0 }
small { display:block; color:var(--rp-muted); font-size:13px }
summary { color:var(--rp-fg); font-size:14px; font-weight:500 }
@media(max-width:520px){ .flow{flex-direction:column; align-items:start} .arrow{transform:rotate(90deg)} }
</style>
<p>Refreshing the page now brings you back to the run you were reading. Each worktree remembers its own selection.</p>
<div class="flow">
<div class="step"><small>Selected run</small>Run #41</div>
<span class="arrow">→</span>
<div class="step"><small>Refresh</small>Check history</div>
<span class="arrow">→</span>
<div class="step"><small>Restored run</small>Run #41</div>
</div>
<details><summary>What if the saved run is gone?</summary>
<p>When the saved run has expired, the latest available run opens. Switching worktrees leaves the original selection intact.</p>
<button data-file="web/src/run-list.tsx">View run-list.tsx</button>
</details>`;

function htmlStory(text: string): Story {
  return {
    args: {
      ...demo.args,
      read: async (path, signal) => {
        const value = await demo.args!.read!(path, signal);
        if (path === "reports/history") {
          const view = value as { summary: object };
          return { ...view, summary: { ...view.summary, format: "html", text } };
        }
        return value;
      },
    },
  };
}
export const HtmlReport = htmlStory(longReport);
export const ShortHtmlReport = htmlStory(description);
