import { createElement } from "react";
import { pointerFocus } from "../src/lib/pointer-focus";
import type { Preview, ReactRenderer } from "@storybook/react-vite";
import { withThemeByClassName } from "@storybook/addon-themes";
import "../src/index.css";

const preview: Preview = {
  decorators: [
    (Story, context) =>
      context.title === "Redpact/Layout/AppShell"
        ? createElement(Story)
        : createElement("div", { ...pointerFocus, className: "contents" }, createElement(Story)),
    withThemeByClassName<ReactRenderer>({ themes: { light: "", dark: "dark" }, defaultTheme: "light" }),
  ],
  parameters: {
    backgrounds: { disable: true },
    options: {
      storySort: {
        order: [
          "Redpact",
          [
            "Layout",
            ["AppShell", "Sidebar", "PageHeader"],
            "Worktree",
            ["Header", "Toolbar", "Report", "Diff", "Tests", "ChatPanel", "Merge"],
            "Git Graph",
            ["Graph", "CommitDetail", "FileViewer"],
            "Infrastructure",
            "Settings",
            "Onboarding",
          ],
          "UI",
          ["Overview", "*"],
          "Foundations",
        ],
      },
    },
  },
};

export default preview;
