import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Reviews } from "./Reviews";
import { useCheckouts } from "./api/queries";

vi.mock("./api/queries", () => ({ useCheckouts: vi.fn() }));
afterEach(cleanup);

it("shows an empty review workspace when no worktrees are connected", () => {
  vi.mocked(useCheckouts).mockReturnValue({ data: [], loading: false });
  render(<Reviews />);
  expect(screen.getByRole("heading", { name: "Reviews" })).toBeTruthy();
  expect(screen.getByText("No worktrees")).toBeTruthy();
});

it("labels the worktree sidebar as workspace navigation", () => {
  vi.mocked(useCheckouts).mockReturnValue({ data: [], loading: false });
  render(<Reviews />);
  expect(screen.getByRole("navigation", { name: "Worktrees" })).toBeTruthy();
});
