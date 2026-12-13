import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { composeStories } from "@storybook/react-vite";
import * as stories from "./chat.stories";

afterEach(cleanup);

it("keeps a draft available when a question fails to send", async () => {
  const { SendFailed } = composeStories(stories);
  render(<SendFailed />);
  fireEvent.keyDown(screen.getByRole("button", { name: "Suggested questions" }), { key: "Enter" });
  fireEvent.click(await screen.findByRole("menuitem", { name: "Check risks" }));
  fireEvent.click(screen.getByRole("button", { name: "Send question" }));
  expect(await screen.findByRole("alert")).toBeDefined();
  expect(screen.getByDisplayValue(/Which changes/)).toBeDefined();
});
