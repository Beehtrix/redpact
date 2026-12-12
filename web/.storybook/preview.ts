import { createElement } from "react";
import { pointerFocus } from "../src/lib/pointer-focus";
import type { Preview, ReactRenderer } from "@storybook/react-vite";
import { withThemeByClassName } from "@storybook/addon-themes";
import "../src/index.css";

const preview: Preview = {
  decorators: [
    (Story, context) =>
      context.title === "Redpact/App"
        ? createElement(Story)
        : createElement("div", { ...pointerFocus, className: "contents" }, createElement(Story)),
    withThemeByClassName<ReactRenderer>({ themes: { light: "", dark: "dark" }, defaultTheme: "light" }),
  ],
  parameters: {
    backgrounds: { disable: true },
    options: { storySort: { order: ["Redpact", ["App", "Review toolbar", "*"], "UI", ["Overview", "*"], "Foundations"] } },
  },
};

export default preview;
