import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Reviews } from "./Workspace";
import { useCheckouts } from "./api/queries";

vi.mock("./api/queries", () => ({
  useCheckouts: vi.fn(),
  useProjects: () => ({ data: { projects: [] } }),
  useInbox: () => ({}),
  useStack: () => ({}),
  useReposTests: () => ({}),
}));
afterEach(cleanup);

it("shows an empty review workspace when no worktrees are connected", () => {
  vi.mocked(useCheckouts).mockReturnValue({ data: [], loading: false });
  render(<Reviews />);
  expect(screen.getByRole("link", { name: "History" })).toBeTruthy();
  expect(screen.getByRole("link", { name: "Get started" })).toBeTruthy();
});

it("labels the worktree sidebar as workspace navigation", () => {
  vi.mocked(useCheckouts).mockReturnValue({ data: [], loading: false });
  render(<Reviews />);
  expect(screen.getByRole("navigation", { name: "Workspace" })).toBeTruthy();
});
