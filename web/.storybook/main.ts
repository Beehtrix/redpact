import type { StorybookConfig } from "@storybook/react-vite";

export default {
  framework: "@storybook/react-vite",
  stories: [
    "../src/components/app/pages/worktree.stories.tsx",
    "../src/components/app/pages/git-graph.stories.tsx",
    "../src/components/app/pages/infrastructure.stories.tsx",
    "../src/components/app/pages/settings.stories.tsx",
    "../src/components/app/pages/onboarding.stories.tsx",
    "../src/*.stories.tsx",
    "../src/components/ui/*.stories.tsx",
    "../src/components/app/{reviews,review-toolbar}.stories.tsx",
    "../src/components/app/catalog/*.stories.tsx",
  ],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y", "@storybook/addon-themes"],
  features: { componentsManifest: true },
} satisfies StorybookConfig;
