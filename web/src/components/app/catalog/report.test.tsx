import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { composeStories } from "@storybook/react-vite";
import { afterEach, expect, it } from "vitest";

import * as reports from "./report.stories";
import * as diffs from "./diff.stories";
import * as tests from "./tests.stories";

afterEach(cleanup);
const { Ready } = composeStories(reports);
const { Changes } = composeStories(diffs);
const { Passed } = composeStories(tests);

it("opens the selected file from the work report", () => {
  render(<Ready />);
  fireEvent.click(screen.getByTitle("web/src/run-list.tsx"));
  expect(screen.getByRole("checkbox", { name: "Reviewed web/src/run-list.tsx" })).toBeDefined();
});

it("filters reviewed files without losing progress", () => {
  render(<Changes />);
  fireEvent.click(screen.getByRole("checkbox", { name: "Reviewed web/src/run-list.tsx" }));
  fireEvent.click(screen.getByRole("button", { name: "Hide reviewed" }));
  expect(screen.getByText("1 of 3 reviewed")).toBeDefined();
  expect(screen.queryByRole("checkbox", { name: "Reviewed web/src/run-list.tsx" })).toBeNull();
});

it("opens the previous failed run and compares it to main", () => {
  render(<Passed />);
  fireEvent.click(screen.getByRole("button", { name: "Run history" }));
  fireEvent.click(screen.getByRole("button", { name: "run-41" }));
  fireEvent.click(screen.getByRole("button", { name: /Web.*Failed/ }));
  expect(screen.getByText("Passed on main")).toBeDefined();
});
