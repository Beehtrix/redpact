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
