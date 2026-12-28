import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vite-plus/test";
import { create } from "../create";
import { checkLinks, readPages } from "../src/lib/read";
import site from "../template/docs.config";

let apps: string;
beforeEach(() => {
  apps = mkdtempSync(path.join(tmpdir(), "docs-create-"));
});
afterEach(() => rmSync(apps, { recursive: true }));

describe("create", () => {
  it("copies the starter and names the package after the folder", () => {
    const folder = create("handbook", apps);
    expect(JSON.parse(readFileSync(path.join(folder, "package.json"), "utf8")).name).toBe(
      "@method/handbook",
    );
    expect(readFileSync(path.join(folder, "README.md"), "utf8")).toMatch(/^# handbook\n/);
    expect(readdirSync(folder)).toEqual(
      expect.arrayContaining(["astro.config.ts", "content", "demos"]),
    );
  });

  it("refuses a name that is taken or that can't be a package name", () => {
    create("handbook", apps);
    expect(() => create("handbook", apps)).toThrow("already exists");
    expect(() => create("../Handbook", apps)).toThrow("Name the site in lowercase");
    expect(() => create("", apps)).toThrow("Name the site in lowercase");
  });

  it("starts with pages that are all listed and links that all work", () => {
    const content = path.join(create("handbook", apps), "content");
    const files = readdirSync(content, { recursive: true, encoding: "utf8" })
      .filter((file) => file.endsWith(".mdx"))
      .map((file): [string, string] => [
        file.slice(0, -".mdx".length),
        readFileSync(path.join(content, file), "utf8"),
      ]);
    expect(() => checkLinks(readPages(site, new Map(files)))).not.toThrow();
  });
});
