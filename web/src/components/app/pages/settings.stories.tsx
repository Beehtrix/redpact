import { page, type Story, demo, navigate, type Context } from "./preview";
import { screen, within } from "storybook/test";

export default { ...page, title: "Pages/Settings" };

async function settings(ctx: Context, tab?: string) {
  await navigate(ctx, "Settings");
  await screen.findByRole("switch", { name: "Dark mode" });
  if (tab) {
    const tabs = within(await screen.findByRole("tablist", { name: "Settings" }));
    await ctx.userEvent.click(tabs.getByRole("tab", { name: tab }));
  }
}
export const General: Story = { args: demo.args, play: async (ctx) => settings(ctx) };
export const Tests: Story = { args: demo.args, play: async (ctx) => settings(ctx, "Tests") };
export const Environment: Story = { args: demo.args, play: async (ctx) => settings(ctx, "Environment") };
