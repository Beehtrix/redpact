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

it("opens the previous failed run and compares it to main", async () => {
  render(<Passed />);
  fireEvent.click(screen.getByRole("button", { name: "Run history" }));
  fireEvent.click(await screen.findByRole("button", { name: /Full run.*failed/ }));
  fireEvent.click(screen.getByRole("button", { name: /Web.*Failed/ }));
  expect(screen.getByText("Passed on main")).toBeDefined();
});

it("does not advertise questions about a missing report", () => {
  const { Empty } = composeStories(reports);
  render(<Empty />);
  expect(screen.queryByRole("button", { name: "Ask about this report" })).toBeNull();
});

it("does not imply a complete review when the server truncates the diff", () => {
  const { Truncated } = composeStories(diffs);
  render(<Truncated />);
  expect(screen.getByText(/loaded files reviewed/)).toBeDefined();
  expect(screen.queryByRole("progressbar")).toBeNull();
});

it("shows the base comparison before expanding a failed test", () => {
  const { NewFailure } = composeStories(tests);
  render(<NewFailure />);
  expect(screen.getByText("Passed on main")).toBeDefined();
});

it("shows a recorded case with its command log", async () => {
  const { NewFailure } = composeStories(tests);
  render(<NewFailure />);
  fireEvent.click(screen.getByRole("button", { name: /Web.*Failed/ }));
  expect(screen.getByText("Expected run 41, received run 42.")).toBeDefined();
  fireEvent.click(screen.getByRole("button", { name: "View log" }));
  expect(await screen.findByText(/FAIL selection.test.ts/)).toBeDefined();
});
it("records a change request for the current report", async () => {
  render(<Ready />);
  fireEvent.click(screen.getByRole("button", { name: "Request changes" }));
  fireEvent.change(screen.getByRole("textbox", { name: "What needs to change?" }), { target: { value: "Cover the missing branch." } });
  fireEvent.click(screen.getByRole("button", { name: "Send request" }));
  expect(await screen.findByText("Request sent")).toBeDefined();
  expect(screen.getByText("Cover the missing branch.")).toBeDefined();
});
it("keeps interactive HTML reports inside opaque CSP frames", () => {
  const { Html } = composeStories(reports);
  render(<Html />);
  const frame = screen.getByTitle("Work report");
  expect(frame.getAttribute("sandbox")).toBe("allow-scripts");
  expect(frame.getAttribute("srcdoc")).toContain("default-src 'none'");
  expect(frame.getAttribute("srcdoc")).toContain("window.redpact.openFile");
});

it("renders Markdown structure while treating embedded HTML as plain text", () => {
  const { Markdown } = composeStories(reports);
  render(<Markdown />);
  expect(screen.getByRole("heading", { name: "Verification" })).toBeDefined();
  expect(screen.getByText("Passed").tagName).toBe("STRONG");
  expect(screen.getByText("run-41").tagName).toBe("CODE");
  expect(screen.getByText("<em>Literal markup</em>")).toBeDefined();
});

it("switches report versions from the title row and marks the current choice", async () => {
  render(<Ready />);
  const trigger = screen.getByRole("button", { name: "Report version" });
  expect(screen.getByRole("heading", { level: 1 }).parentElement?.contains(trigger)).toBe(true);
  expect(trigger.textContent).toContain("v3");
  fireEvent.keyDown(trigger, { key: "Enter" });
  expect(await screen.findByRole("menuitemradio", { name: /v3/, checked: true })).toBeDefined();
  fireEvent.click(screen.getByRole("menuitemradio", { name: /v2/ }));
  expect(await screen.findByText("Initial selection by branch.")).toBeDefined();
  expect(trigger.textContent).toContain("v2");
  fireEvent.keyDown(trigger, { key: "Enter" });
  expect(await screen.findByRole("menuitemradio", { name: /v2/, checked: true })).toBeDefined();
  fireEvent.click(screen.getByRole("menuitemradio", { name: /v3/ }));
  expect(screen.queryByText("Initial selection by branch.")).toBeNull();
  expect(trigger.textContent).toContain("v3");
});

it("sizes the report only from its opaque frame, including when content collapses", () => {
  const { Html } = composeStories(reports);
  render(<Html />);
  const frame = screen.getByTitle("Work report") as HTMLIFrameElement;
  function resize(height: unknown, source = frame.contentWindow, origin = "null") {
    fireEvent(window, new MessageEvent("message", { source, origin, data: { redpact: "report-height", height } }));
  }
  resize(387.2);
  expect(frame.style.height).toBe("388px");
  resize(125);
  resize(800, window);
  resize(850, frame.contentWindow, "https://example.org");
  resize(-45);
  resize(Infinity);
  resize("880");
  expect(frame.style.height).toBe("125px");
});

it("offers a full screen view of the HTML description", () => {
  const { Html } = composeStories(reports);
  render(<Html />);
  expect(screen.getByRole("heading", { name: "Description" })).toBeDefined();
  expect(screen.getByRole("button", { name: "Expand report" })).toBeDefined();
});
