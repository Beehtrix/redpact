import { page, type Story, demo, navigate, type Context } from "./preview";

export default { ...page, title: "Pages/Infrastructure" };

async function services(ctx: Context) {
  await navigate(ctx, "Infrastructure");
  await ctx.canvas.findByRole("heading", { name: "Infrastructure" });
}
export const Services: Story = { args: demo.args, play: services };
export const Diagram: Story = {
  args: demo.args,
  play: async (ctx) => {
    await services(ctx);
    await ctx.userEvent.click(await ctx.canvas.findByRole("tab", { name: "Diagram" }));
    await ctx.canvas.findByTitle("Architecture diagram");
  },
};
