import { Progress } from "./components/ui/progress";
import { render, screen } from "@testing-library/react";
import { composeStories } from "@storybook/react-vite";
import { expect, it } from "vitest";
import * as buttonStories from "./components/ui/button.stories";

const { Running, Refresh } = composeStories(buttonStories);

it("shows a disabled action while a Redpact test is running", () => {
  render(<Running />);
  expect(screen.getByRole("button", { name: "Running tests", busy: true }).hasAttribute("disabled")).toBe(true);
});

it("names the icon-only refresh action", () => {
  render(<Refresh />);
  expect(screen.getByRole("button", { name: "Refresh runs" })).toBeDefined();
});

it("registers every shared UI component in Storybook with examples and documentation", async () => {
  const components = import.meta.glob(["./components/ui/*.tsx", "!./components/ui/*.stories.tsx", "!./components/ui/*.test.tsx"]);
  const stories = import.meta.glob<{ default: { title: string; component: unknown; tags: string[] } }>("./components/ui/*.stories.tsx");
  for (const path of Object.keys(components)) {
    const story = path.replace(".tsx", ".stories.tsx");
    expect(stories[story], path).toBeDefined();
    const module = await stories[story]();
    expect(module.default.title).toMatch(/^UI\//);
    expect(module.default.component).toBeDefined();
    expect(module.default.tags).toContain("autodocs");
    expect(Object.keys(module).some((name) => name !== "default")).toBe(true);
  }
});

it("exposes the displayed run progress to assistive technology", () => {
  render(<Progress aria-label="Tests completed" value={75} />);
  expect(screen.getByRole("progressbar", { name: "Tests completed" }).getAttribute("aria-valuenow")).toBe("75");
});
