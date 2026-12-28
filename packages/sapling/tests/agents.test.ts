import { describe, expect, it } from "vite-plus/test";
import { addressOn, joinPages, listPages } from "../src/lib/agents";
import { checkLinks, readPages } from "../src/lib/read";

const read = (index: string, menu = "# Menu\n\nOpens a list\nof actions.\n") =>
  readPages(
    { name: "Compose", sections: { Start: ["index"], Use: ["menu"] } },
    new Map(Object.entries({ index, menu })),
  );
const address = addressOn(new URL("https://compose.example.com"));
const join = (index: string, on = address) => joinPages(read(index), ({ source }) => source, on);

describe("listPages", () => {
  it("lists every page under its section, each on one line", () => {
    expect(listPages("Compose", read("# Introduction\n\nParts for apps.\n"), address)).toBe(
      `# Compose

> Parts for apps.

## Start

- [Introduction](https://compose.example.com/index.md): Parts for apps.

## Use

- [Menu](https://compose.example.com/menu.md): Opens a list of actions.

## Optional

- [All pages in one file](https://compose.example.com/llms-full.txt): For a tool that can't follow links.
`,
    );
  });
});

describe("joinPages", () => {
  it("keeps every page, in order", () => {
    expect(join("# Introduction\n\nParts.\n")).toBe(
      "# Introduction\n\nParts.\n\n---\n\n# Menu\n\nOpens a list\nof actions.\n",
    );
  });

  it("points links between pages at their Markdown, and leaves code and other sites alone", () => {
    const text = join(
      "# Introduction\n\n[/menu](/menu#use) [list](/llms.txt) [below](#parts) [web](https://a.example/menu)\n\n`[menu](/menu)`\n",
    );
    expect(text).toContain("[/menu](https://compose.example.com/menu.md#use)");
    expect(text).toContain("[list](https://compose.example.com/llms.txt)");
    expect(text).toContain("[below](https://compose.example.com/index.md#parts)");
    expect(text).toContain("[web](https://a.example/menu)");
    expect(text).toContain("`[menu](/menu)`");
  });

  it("writes paths when the site has no address yet", () => {
    expect(join("# Introduction\n\n[Menu](/menu)\n", addressOn())).toContain("[Menu](/menu.md)");
  });
});

it("lets a page link to both files", () => {
  const pages = read("# Introduction\n\n[List](/llms.txt) and [all](/llms-full.txt).\n");
  expect(() => checkLinks(pages)).not.toThrow();
});
