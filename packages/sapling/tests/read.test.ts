import { describe, expect, it } from "vite-plus/test";
import { toMarkdown } from "../src/lib/markdown";
import { checkLinks, parse, readPages, splitAtHeadings } from "../src/lib/read";
import type { Site } from "../src/lib/site";

const site: Site = { name: "Compose", sections: { Start: ["index", "install"], Use: ["menu"] } };
const page = (title: string) => `# ${title}\n\nWhat it is for.\n`;
const files = { index: page("Compose"), install: page("Install"), menu: page("Menu") };
const read = (entries: Record<string, string>, sections = site.sections) =>
  readPages({ ...site, sections }, new Map(Object.entries(entries)));

describe("parse", () => {
  it("reads the title, description, headings and links from the Markdown", () => {
    const source = "# Tabs\n\nSwitches `views`.\n\n## Use\n\nSee [menu](/menu).\n\n### Use\n";
    expect(parse(source)).toEqual({
      title: "Tabs",
      description: "Switches views.",
      headings: [
        { depth: 2, id: "use", text: "Use" },
        { depth: 3, id: "use-1", text: "Use" },
      ],
      links: ["/menu"],
    });
  });

  it("says how to start a page that has no title or description", () => {
    expect(() => parse("Text first.")).toThrow("Start the page with its title");
    expect(() => parse("# Tabs\n\n## Use")).toThrow("Follow the title with one paragraph");
  });
});

describe("splitAtHeadings", () => {
  const source =
    "# Tabs\n\nIntro.\n\n## Use\n\n```md\n## Not a heading\n```\n\n### Use\n\n#### Deeper\n\nText.\n";

  it("gives each part the id its heading has on the page, and skips code and deeper headings", () => {
    const ids = splitAtHeadings(source).map(({ id }) => id);
    expect(ids).toEqual([undefined, ...parse(source).headings.map(({ id }) => id)]);
  });

  it("loses no text", () => {
    for (const text of [source, "# Tabs\n\nIntro.\n", ""]) {
      expect(
        splitAtHeadings(text)
          .map((part) => part.text)
          .join(""),
      ).toBe(text);
    }
  });
});

describe("readPages", () => {
  it("follows the order in the config and serves `index` at the root", () => {
    expect(read(files).map(({ href, markdown, section }) => [href, markdown, section])).toEqual([
      ["/", "/index.md", "Start"],
      ["/install", "/install.md", "Start"],
      ["/menu", "/menu.md", "Use"],
    ]);
  });

  it("refuses a site with no first page, or a page at an address the framework uses", () => {
    expect(() => read({ install: page("Install") }, { Start: ["install"] })).toThrow(
      'lists no "index"',
    );
    expect(() =>
      read({ index: page("Compose"), stageshow: page("Stage") }, { Start: ["index", "stageshow"] }),
    ).toThrow("uses the address /stageshow itself");
    expect(() =>
      read(
        { index: page("Compose"), markdown: page("Markdown") },
        { Start: ["index", "markdown"] },
      ),
    ).toThrow("uses the address /markdown itself");
  });

  it("names a page that is listed but missing, unlisted, or badly formed", () => {
    const { install: _, ...rest } = files;
    expect(() => read(rest)).toThrow("content/install.mdx is missing");
    expect(() => read({ ...files, extra: page("Extra") })).toThrow(
      "content/extra.mdx is not in docs.config.ts",
    );
    expect(() => read({ ...files, install: "No title" })).toThrow("content/install.mdx:");
  });
});

describe("checkLinks", () => {
  it("names links to pages and headings that do not exist", () => {
    const links =
      "\n[a](/install) [b](#use) [c](/gone) [d](https://example.com) [e](/#gone)\n\n## Use\n";
    expect(() => checkLinks(read({ ...files, index: page("Compose") + links }))).toThrow(
      "Links that go nowhere:\n/ links to /gone\n/ links to /#gone",
    );
  });

  it("accepts the first page, headings and Markdown copies", () => {
    const links = "\n[a](/) [b](/#use) [c](/index.md) [d](/menu.md)\n\n## Use\n";
    expect(() => checkLinks(read({ ...files, index: page("Compose") + links }))).not.toThrow();
  });
});

describe("toMarkdown", () => {
  it("swaps a demo for its source and leaves one shown as code alone", () => {
    const source = '<Demo name="menu" />\n\n```mdx\n<Demo name="menu" />\n```\n';
    const result = toMarkdown(source, (name) => `source of ${name}`);
    expect(result).toContain("```tsx\nsource of menu\n```");
    expect(result).toContain('```mdx\n<Demo name="menu" />\n```');
  });

  it("writes a shortcut as its keys, except where code shows how to make one", () => {
    const code = "```mdx\n<Kbd>⌘K</Kbd>\n```";
    expect(toMarkdown(`Press <Kbd>⌘K</Kbd>.\n\n${code}\n`, String)).toBe(`Press ⌘K.\n\n${code}\n`);
  });

  it("writes npm's commands in a fence that other tools know", () => {
    const code = "```npm\nnpm install zod\n```";
    const example = `\`\`\`\`md\n${code}\n\`\`\`\``;
    expect(toMarkdown(`${example}\n\n${code}\n`, String)).toBe(
      `${example}\n\n\`\`\`bash\nnpm install zod\n\`\`\`\n`,
    );
  });
});
