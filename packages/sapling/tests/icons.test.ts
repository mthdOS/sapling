import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vite-plus/test";
import { drawnIcons, followsInSafari } from "../src/icons";

let folder: string;
beforeEach(() => {
  folder = mkdtempSync(path.join(tmpdir(), "docs-icons-"));
});
afterEach(() => rmSync(folder, { recursive: true }));

function publicWith(...files: string[]): URL {
  for (const file of files) writeFileSync(path.join(folder, file), "");
  return pathToFileURL(`${folder}/`);
}

describe("the tab's icon", () => {
  it("is drawn for a site that has none, and follows the theme in Safari", () => {
    const site = publicWith();
    expect(drawnIcons(site)).toEqual(["favicon.svg", "favicon-light.png", "favicon-dark.png"]);
    expect(followsInSafari(site)).toBe(true);
  });

  it("leaves a site's own PNG in place", () => {
    const site = publicWith("favicon-dark.png");
    expect(drawnIcons(site)).toEqual(["favicon.svg", "favicon-light.png"]);
    expect(followsInSafari(site)).toBe(true);
  });

  it("never shows a drawn PNG in place of a site's own SVG", () => {
    const site = publicWith("favicon.svg", "favicon-light.png");
    expect(drawnIcons(site)).toEqual([]);
    expect(followsInSafari(site)).toBe(false);
  });

  it("follows the theme in Safari when a site has its own SVG and both PNGs", () => {
    const site = publicWith("favicon.svg", "favicon-light.png", "favicon-dark.png");
    expect(drawnIcons(site)).toEqual([]);
    expect(followsInSafari(site)).toBe(true);
  });
});
