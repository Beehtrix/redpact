import type { Preview, ReactRenderer } from "@storybook/react-vite";
import { withThemeByClassName } from "@storybook/addon-themes";
import "../src/index.css";

const preview: Preview = {
  decorators: [withThemeByClassName<ReactRenderer>({ themes: { light: "", dark: "dark" }, defaultTheme: "light" })],
  parameters: {
    backgrounds: { disable: true },
    options: { storySort: { order: ["UI", ["Overview", "*"], "Foundations", "Redpact"] } },
  },
};

export default preview;
