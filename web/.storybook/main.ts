import type { StorybookConfig } from "@storybook/react-vite";

export default {
  framework: "@storybook/react-vite",
  stories: [
    "../src/*.stories.tsx",
    "../src/components/ui/*.stories.tsx",
    "../src/components/app/app.stories.tsx",
    "../src/components/work/{agent-runs,test-results,commit-history}.stories.tsx",
  ],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y", "@storybook/addon-themes"],
  features: { componentsManifest: true },
} satisfies StorybookConfig;
