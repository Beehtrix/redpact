# Redpact web

Run `npm ci` and `npm run dev` from this directory. The dashboard reads the local runtime through same-origin `/api/v1` endpoints. The Redpact App story uses local examples. Both use the shadcn Nova preset, Radix primitives, and a contrast-adjusted [Cuelark Linear theme](https://ui.cuelark.com/themes/linear) in `src/index.css`.

Use `npx shadcn add <component>` to add official components. For a community component, check the source license and assets for permission to modify and redistribute them, then use the registry's install URL with `npx shadcn add <url>`. Keep required attribution and use the shared theme tokens.

Run `npm run storybook` here to browse the [local catalog](http://127.0.0.1:6006). The theme toolbar switches between light and dark. The [component manifest](http://127.0.0.1:6006/manifests/components.json) exposes component metadata and usage examples for coding tools. The [story index](http://127.0.0.1:6006/index.json) lists individual previews.

Keep typed `*.stories.tsx` examples beside their components with a `component` reference and the `autodocs` tag. Reuse the stories in Vitest with `composeStories`. Run `npm run build-storybook` to generate the standalone catalog in `storybook-static/`.
