import { expect, it } from "vitest";

const stories = import.meta.glob(["./*.stories.tsx", "../pages/*.stories.tsx", "../{reviews,review-toolbar}.stories.tsx"], {
  eager: true,
  import: "default",
});

it.each([
  "Layout/Sidebar",
  "Layout/PageHeader",
  "Worktree/Header",
  "Worktree/Toolbar",
  "Worktree/Overview",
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

it.each(["Worktree", "Git Graph", "Infrastructure", "Settings", "Onboarding"])("registers fullscreen Pages/%s", (group) => {
  expect(Object.values(stories)).toContainEqual(
    expect.objectContaining({ title: "Pages/" + group, parameters: expect.objectContaining({ layout: "fullscreen" }) }),
  );
});

it("retires the AppShell group", () => {
  expect(Object.values(stories)).not.toContainEqual(expect.objectContaining({ title: "Redpact/Layout/AppShell" }));
});
