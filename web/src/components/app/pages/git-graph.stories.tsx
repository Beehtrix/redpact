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
    await ctx.canvas.findByRole("button", { name: "web/src/history.ts", pressed: true });
  },
};
export const FileTree: Story = {
  args: demo.args,
  play: async (ctx) => {
    await history(ctx);
    await ctx.userEvent.click(await ctx.canvas.findByRole("tab", { name: "File tree" }));
  },
};
