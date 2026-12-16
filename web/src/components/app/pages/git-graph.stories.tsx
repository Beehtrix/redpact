import type { Graph } from "@/api/generated/git";
import { page, type Story, demo, navigate, type Context } from "./preview";

export default { ...page, title: "Pages/Git Graph" };

async function history(ctx: Context) {
  await navigate(ctx, "Git Graph");
  await ctx.canvas.findByRole("list", { name: "Git graph" });
}
export const History: Story = { args: demo.args, play: history };
export const Changes: Story = {
  args: demo.args,
  play: async (ctx) => {
    await history(ctx);
    await ctx.userEvent.click(await ctx.canvas.findByRole("tab", { name: "Changes" }));
    await ctx.canvas.findByRole("button", { name: "src/main/kotlin/waitlist/VacancyAlerts.kt", pressed: true });
  },
};
export const FileTree: Story = {
  args: demo.args,
  play: async (ctx) => {
    await history(ctx);
    await ctx.userEvent.click(await ctx.canvas.findByRole("tab", { name: "File tree" }));
  },
};

export const LargeCommit: Story = {
  args: {
    ...demo.args,
    read: async (path, signal) => {
      if (path === "repos/0/graph") {
        const graph = (await demo.args!.read!(path, signal)) as Graph;
        const older = Array.from({ length: 60 }, (_, index) => ({
          ...graph.commits[index % graph.commits.length],
          sha: (1000000 + index).toString(),
          parents: index < 59 ? [String(1000001 + index)] : [],
        }));
        return { ...graph, commits: [...graph.commits, ...older] };
      }
      if (path.endsWith("/changes")) {
        const files = Array.from({ length: 40 }, (_, index) => ({
          path: index === 0 ? "src/main/kotlin/waitlist/VacancyAlerts.kt" : "src/main/kotlin/waitlist/fixtures/Entry" + index + ".kt",
          status: "added",
          old: null,
          new: Array.from(
            { length: 90 },
            (_value, line) =>
              "export const run" +
              line +
              " = " +
              JSON.stringify({ id: line, branch: "feat/vacancy-alerts", selected: line === 41, file: index }),
          ),
        }));
        return {
          files,
          stats: files.map((file) => ({ path: file.path, insertions: file.new.length, deletions: 0 })),
          total: { changed: files.length, insertions: 3600, deletions: 0 },
          truncated: false,
        };
      }
      return demo.args!.read!(path, signal);
    },
  },
  play: Changes.play,
};
