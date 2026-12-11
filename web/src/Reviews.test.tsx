import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Reviews } from "./Workspace";
import { createMockClient } from "./mock/client";
import { useInbox, useCheckouts } from "./api/queries";

vi.mock("./api/queries", () => ({
  useCheckouts: vi.fn(),
  useProjects: () => ({ data: { projects: [] } }),
  useInbox: vi.fn(() => ({})),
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

it("restores a collapsed worktree group after searching", async () => {
  const client = createMockClient();
  const { projects } = await client.listProjects();
  const data = await client.getInbox(projects[0].id);
  vi.mocked(useInbox).mockReturnValue({ data, loading: false });
  vi.mocked(useCheckouts).mockReturnValue({ data: [], loading: false });
  render(<Reviews />);
  const button = () => screen.getByRole("button", { name: /Needs you/ });
  expect(button().getAttribute("aria-expanded")).toBe("true");
  fireEvent.click(button());
  expect(button().getAttribute("aria-expanded")).toBe("false");
  expect(screen.getByRole("button", { name: /Blocked/ }).getAttribute("aria-expanded")).toBe("true");
  const search = screen.getByRole("searchbox");
  fireEvent.change(search, { target: { value: "order-refund" } });
  expect(button().getAttribute("aria-expanded")).toBe("true");
  fireEvent.change(search, { target: { value: "" } });
  expect(button().getAttribute("aria-expanded")).toBe("false");
});
