import { describe, expect, it } from "vite-plus/test";
import { toMarkdown } from "../src/lib/markdown";
import { checkLinks, parse, readPages } from "../src/lib/read";
import type { Site } from "../src/lib/site";

const compose = { name: "Compose", sections: { Start: ["index", "install"] } };
const site: Site = {
  name: "Method",
  products: { compose, sapling: { name: "Sapling", sections: { Start: ["index"] } } },
};
const page = (title: string) => `# ${title}\n\nWhat it is for.\n`;
const files = {
  "compose/index": page("Compose"),
  "compose/install": page("Install"),
  "sapling/index": page("Sapling"),
};
/** A site about one product, with these pages in it. */
const readOne = (names: string[]) =>
  readPages(
    { name: "Compose", products: { compose: { name: "Compose", sections: { Start: names } } } },
    new Map(names.map((name) => [`compose/${name}`, page(name)])),
  );
const read = (entries: Record<string, string>) => readPages(site, new Map(Object.entries(entries)));

describe("parse", () => {
  it("reads the title, description, headings and links from the Markdown", () => {
    const source =
      "# Tabs\n\nSwitches `views`.\n\n## Use\n\nSee [menu](/compose/menu).\n\n### Use\n";
    expect(parse(source)).toEqual({
      title: "Tabs",
      description: "Switches views.",
      headings: [
        { depth: 2, id: "use", text: "Use" },
        { depth: 3, id: "use-1", text: "Use" },
      ],
      links: ["/compose/menu"],
    });
  });

  it("says how to start a page that has no title or description", () => {
    expect(() => parse("Text first.")).toThrow("Start the page with its title");
    expect(() => parse("# Tabs\n\n## Use")).toThrow("Follow the title with one paragraph");
  });
});

describe("readPages", () => {
  it("follows the order in the config and serves `index` at the product's address", () => {
    expect(read(files).map(({ href, section }) => [href, section])).toEqual([
      ["/compose", "Start"],
      ["/compose/install", "Start"],
      ["/sapling", "Start"],
    ]);
  });

  it("serves the only product of a site from the root", () => {
    expect(readOne(["index", "install"]).map(({ href, markdown }) => [href, markdown])).toEqual([
      ["/", "/index.md"],
      ["/install", "/install.md"],
    ]);
  });

  it("refuses a product with no first page, or a page at an address the framework uses", () => {
    expect(() => readOne(["install"])).toThrow('lists no "index" under compose');
    expect(() => readOne(["index", "stageshow"])).toThrow("uses the address /stageshow itself");
  });

  it("names a page that is listed but missing, unlisted, or badly formed", () => {
    const { "compose/install": _, ...rest } = files;
    expect(() => read(rest)).toThrow("content/compose/install.mdx is missing");
    expect(() => read({ ...files, "compose/extra": page("Extra") })).toThrow(
      "content/compose/extra.mdx is not in docs.config.ts",
    );
    expect(() => read({ ...files, "compose/install": "No title" })).toThrow(
      "content/compose/install.mdx:",
    );
  });
});

describe("checkLinks", () => {
  it("names links to pages and headings that do not exist", () => {
    const links =
      "\n[a](/compose/install) [b](#use) [c](/compose/gone) [d](https://example.com)\n\n## Use\n";
    const pages = read({ ...files, "compose/index": page("Compose") + links });
    expect(() => checkLinks(pages)).toThrow(
      "Links that go nowhere:\n/compose links to /compose/gone",
    );
    expect(() => checkLinks(read(files))).not.toThrow();

    const [first, second] = readOne(["index", "install"]);
    const root = [{ ...first!, links: ["/", "/install", "/index.md"] }, second!];
    expect(() => checkLinks(root)).not.toThrow();
  });
});

describe("toMarkdown", () => {
  it("swaps a demo for its source and leaves one shown as code alone", () => {
    const source = '<Demo name="menu" />\n\n```mdx\n<Demo name="menu" />\n```\n';
    const result = toMarkdown(source, (name) => `source of ${name}`);
    expect(result).toContain("```tsx\nsource of menu\n```");
    expect(result).toContain('```mdx\n<Demo name="menu" />\n```');
  });
});
