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
    await canvas.findByText("kafka");
  },
};
export const AgentChat: Story = {
  args: demo.args,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole("button", { name: "Agent" }));
    await canvas.findByRole("textbox", { name: "Message" });
  },
};
export const Blocked: Story = { args: { ...demo.args, initialCheckout: "signup" } };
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
      if (path === "checkouts/vacancy/changes") {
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
      if (path === "reports/vacancy") {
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
<p>Opening a seat now tells the family at the front of the waitlist straight away. Families are told in the order they joined.</p>
<div class="flow">
<div class="step"><small>Daycare</small>1 seat opens</div>
<span class="arrow">→</span>
<div class="step"><small>Waitlist</small>Front family leaves the list</div>
<span class="arrow">→</span>
<div class="step"><small>Kafka</small>Vacancy notice sent</div>
</div>
<details><summary>What about the cached seat count?</summary>
<p>The Redis entry for that daycare is dropped in the same step, so the status page reads the new count instead of waiting a minute.</p>
<button data-file="src/main/kotlin/waitlist/VacancyAlerts.kt">View VacancyAlerts.kt</button>
</details>`;

function htmlStory(text: string): Story {
  return {
    args: {
      ...demo.args,
      read: async (path, signal) => {
        const value = await demo.args!.read!(path, signal);
        if (path === "reports/vacancy") {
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
