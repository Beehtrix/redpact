import { expect, it } from "vitest";

const stories = import.meta.glob(["./*.stories.tsx", "../{app,reviews,review-toolbar}.stories.tsx"], { eager: true, import: "default" });

it.each([
  "Layout/AppShell",
  "Layout/Sidebar",
  "Layout/PageHeader",
  "Worktree/Header",
  "Worktree/Toolbar",
  "Worktree/Report",
  "Worktree/Diff",
  "Worktree/Tests",
  "Worktree/ChatPanel",
  "Worktree/Merge",
  "Git Graph/Graph",
  "Git Graph/CommitDetail",
  "Git Graph/FileViewer",
  "Infrastructure/Diagram",
  "Infrastructure/Services",
  "Settings/General",
  "Settings/Repository",
  "Settings/Environment",
  "Onboarding/GetStarted",
  "Settings/Tests",
  "Onboarding/Setup",
])("registers %s", (group) => {
  expect(Object.values(stories)).toContainEqual(expect.objectContaining({ title: "Redpact/" + group }));
});
