import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("configures the shadcn component registry for this workspace", () => {
  expect(existsSync("components.json")).toBe(true);
});

const css = readFileSync("src/index.css", "utf8");

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

for (const selector of [":root", ".dark"]) {
  const block = css.split(selector + " {")[1].split("}")[0];
  const tokens = Object.fromEntries(Array.from(block.matchAll(/--([\w-]+): (#[\da-f]{6});/gi), ([, name, hex]) => [name, hex]));

  it(selector + " keeps Git lanes distinct and branch names legible on tinted labels", () => {
    const inks = Array.from({ length: 8 }, (_, i) => tokens["git-lane-" + (i + 1)]);
    expect(new Set(inks).size).toBe(8);
    const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    for (const ink of inks) {
      const tint =
        "#" +
        [1, 3, 5]
          .map((i) =>
            Math.round(0.12 * parseInt(ink.slice(i, i + 2), 16) + 0.88 * parseInt(tokens.background.slice(i, i + 2), 16))
              .toString(16)
              .padStart(2, "0"),
          )
          .join("");
      expect(contrast(luminance(ink), luminance(tokens.background))).toBeGreaterThanOrEqual(3);
      expect(contrast(luminance(tokens.foreground), luminance(tint))).toBeGreaterThanOrEqual(4.5);
    }
  });

  it.each([
    ["destructive", "danger-surface"],
    ["destructive", "danger-hover"],
    ["primary-foreground", "primary"],
    ["primary-foreground", "primary-hover"],
    ["foreground", "background"],
    ["muted-foreground", "background"],
    ["muted-foreground", "card"],
    ["muted-foreground", "muted"],
    ["accent-foreground", "accent"],
    ["primary", "background"],
    ["success", "card"],
    ["card-foreground", "card"],
    ["secondary-foreground", "secondary"],
  ])(selector + " keeps %s legible on %s", (text, surface) => {
    expect(tokens).toHaveProperty(text);
    expect(tokens).toHaveProperty(surface);
    const a = luminance(tokens[text]);
    const b = luminance(tokens[surface]);
    expect((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toBeGreaterThanOrEqual(4.5);
  });
}

it("uses Circle geometry with the Nova registry for the workspace and future registry additions", () => {
  expect(JSON.parse(readFileSync("components.json", "utf8")).style).toBe("radix-nova");
  expect(css).toContain("--radius: 0.625rem;");
});

it("uses Linear surfaces in the workspace and the shared catalog", () => {
  expect(css).toContain("--background: #f9f8f9;");
  expect(css).toContain("--background: #08090a;");
  expect(css).toContain("--sidebar: #efeff0;");
});
