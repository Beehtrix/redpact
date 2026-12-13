import { createElement } from "react";
import { pointerFocus } from "../src/lib/pointer-focus";
import type { Preview, ReactRenderer } from "@storybook/react-vite";
import { withThemeByClassName } from "@storybook/addon-themes";
import "../src/index.css";

export default {
  decorators: [
    (Story, context) =>
      context.title.startsWith("Pages/")
        ? createElement(Story)
        : createElement("div", { ...pointerFocus, className: "contents" }, createElement(Story)),
    withThemeByClassName<ReactRenderer>({ themes: { light: "", dark: "dark" }, defaultTheme: "light" }),
  ],
  parameters: {
    backgrounds: { disable: true },
    options: {
      storySort: {
        order: [
          "Pages",
          [
            "Worktree",
            ["Overview", "Diff", "Tests", "Agent Chat", "Desktop Review", "Blocked"],
            "Git Graph",
            ["History", "Changes", "File Tree"],
            "Infrastructure",
            ["Services", "Diagram"],
            "Settings",
            ["General", "Tests", "Environment"],
            "Onboarding",
          ],
          "Redpact",
          [
            "Layout",
            ["Sidebar", "PageHeader"],
            "Worktree",
            ["Header", "Toolbar", "Overview", "Diff", "Tests", "ChatPanel", "Merge"],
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
} satisfies Preview;
