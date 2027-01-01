import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const read = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");

it("package.json, package-lock.json and CARD_VERSION carry the same version", () => {
  const { version } = JSON.parse(read("package.json"));
  expect(JSON.parse(read("package-lock.json")).version).toBe(version);
  expect(read("src/card.ts").match(/CARD_VERSION = "(.+?)"/)?.[1]).toBe(version);
});
