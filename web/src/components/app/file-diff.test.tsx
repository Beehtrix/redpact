import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, it, expect } from "vitest";
import { FileDiff } from "./file-diff";

afterEach(cleanup);
it.each(["added", "deleted"] as const)("shows a file %s on one side", (status) => {
  const lines = ["hello"];
  render(
    <FileDiff
      initial
      file={{ status, path: "file.txt", old: status === "added" ? null : lines, new: status === "added" ? lines : null }}
    />,
  );
  expect(screen.getByText("hello").closest(status === "added" ? "ins" : "del")).not.toBeNull();
});
it("expands omitted lines and keeps unavailable files distinct from additions", () => {
  const lines = Array.from({ length: 10 }, (_, i) => "same " + i);
  const { rerender } = render(<FileDiff initial file={{ status: "modified", path: "file", old: lines, new: [...lines, "last"] }} />);
  expect(screen.queryByText("same 5")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Show 4 unchanged lines" }));
  expect(screen.getByText("same 5")).toBeDefined();
  rerender(<FileDiff initial file={{ status: "modified", path: "binary", old: null, new: null }} />);
  expect(screen.getByText(/Preview unavailable/)).toBeDefined();
});
