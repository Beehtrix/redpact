import { cleanup, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { App } from "./app";
import { appProps } from "./sample";

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

// redpact.dev serves the demo as static files, so a single call to the
// runtime API leaves it on "Couldn't load projects".
it("runs the demo on sample data without the runtime API", async () => {
  const fetch = vi.fn(() => Promise.reject(new Error("no runtime")));
  vi.stubGlobal("fetch", fetch);
  vi.stubGlobal("EventSource", vi.fn());
  render(<App {...await appProps("mock")} />);
  expect(await screen.findByRole("button", { name: "feat/vacancy-alerts" })).toBeDefined();
  expect(fetch).not.toHaveBeenCalled();
  expect(EventSource).not.toHaveBeenCalled();
});

it("uses the runtime API outside the demo build", async () => {
  expect(await appProps(undefined)).toEqual({});
});

it("builds the demo in mock mode", () => {
  const scripts = JSON.parse(readFileSync("package.json", "utf8")).scripts;
  expect(scripts["build:demo"]).toContain("VITE_API=mock");
});
