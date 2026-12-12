import { render, screen } from "@testing-library/react";
import { composeStories } from "@storybook/react-vite";
import { expect, it } from "vitest";
import * as stories from "./components/ui/button.stories";

const { Running, Refresh } = composeStories(stories);

it("shows a disabled action while a Redpact test is running", () => {
  render(<Running />);
  expect(screen.getByRole("button", { name: "Running tests", busy: true }).hasAttribute("disabled")).toBe(true);
});

it("names the icon-only refresh action", () => {
  render(<Refresh />);
  expect(screen.getByRole("button", { name: "Refresh runs" })).toBeDefined();
});
