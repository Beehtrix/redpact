import { existsSync } from "node:fs";
import { expect, it } from "vitest";

it("configures the shadcn component registry for this workspace", () => {
  expect(existsSync("components.json")).toBe(true);
});
