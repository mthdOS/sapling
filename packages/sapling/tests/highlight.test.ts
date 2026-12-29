import type { Element } from "hast";
import { describe, expect, it } from "vite-plus/test";
import { highlightFences } from "../src/lib/highlight";

/** A fence as it is before `highlightFences`. */
function fence(language: string | undefined, code: string): Element {
  const className = language === undefined ? undefined : [`language-${language}`];
  const children = [{ type: "text" as const, value: `${code}\n` }];
  return {
    type: "element",
    tagName: "pre",
    properties: {},
    children: [{ type: "element", tagName: "code", properties: { className }, children }],
  };
}

/** What a fence with this language and code becomes. */
function render(language: string | undefined, code: string): { html: string; pre: Element } {
  const pre = fence(language, code);
  highlightFences()({ type: "root", children: [pre] });
  return { html: String((pre.children[0] as Element).properties["set:html"]), pre };
}

const textOf = (html: string): string => html.replace(/<[^>]+>/g, "");

describe("a fence", () => {
  it("takes the short names people write, such as ts and bash", () => {
    expect(render("ts", "type A = 1").html).toContain('sh__token--keyword" style');
    expect(render("bash", "bun install # once").html).toContain("sh__token--comment");
  });

  it("stays plain text without a language, or with one Sugar High doesn't know", () => {
    for (const language of [undefined, "nonsense"]) {
      const { html } = render(language, "const a = 1");
      expect(html).not.toContain("sh__token--keyword");
      expect(textOf(html)).toBe("const a = 1");
    }
  });

  it("keeps its line breaks, so that copying gives the same code", () => {
    expect(textOf(render("ts", "a;\n\n  b;").html)).toBe("a;\n\n  b;");
  });

  it("escapes HTML", () => {
    expect(render("text", "<img onerror=x>").html).toContain("&lt;img onerror=x&gt;");
  });

  it("takes focus, so that the keyboard can scroll it", () => {
    expect(render("ts", "a").pre.properties.tabindex).toBe("0");
  });
});

describe("an npm fence", () => {
  it("holds a command for each package manager", () => {
    const commands = render("npm", "npm install zod").pre.children.map((code) => {
      const { properties } = code as Element;
      return [properties["data-manager"], textOf(String(properties["set:html"]))];
    });
    expect(commands).toEqual([
      ["npm", "npm install zod"],
      ["pnpm", "pnpm add zod"],
      ["yarn", "yarn add zod"],
      ["bun", "bun add zod"],
    ]);
  });
});

describe("a mermaid fence", () => {
  /** Two fences on one page. */
  function draw(...sources: string[]): Element[] {
    const fences = sources.map((source) => fence("mermaid", source));
    highlightFences()({ type: "root", children: fences });
    return fences;
  }

  const DIAGRAM =
    "flowchart TB\n  accTitle: Two steps\n  a[First] --> b[Second]\n  class b shaded\n";

  it("becomes a drawing with its title and its labels as text", () => {
    const [figure] = draw(DIAGRAM);
    const html = String(figure?.properties["set:html"]);
    expect(figure?.tagName).toBe("figure");
    expect(html).toMatch(/^<svg/);
    for (const text of ["Two steps", "First", "Second"]) expect(html).toContain(`>${text}<`);
  });

  it("keeps the class `shaded`, which prose.css fills", () => {
    expect(String(draw(DIAGRAM)[0]?.properties["set:html"])).toMatch(
      /class="pele-node[^"]* shaded"/,
    );
  });

  it("shares no id with another diagram on the page", () => {
    const ids = draw(DIAGRAM, DIAGRAM).flatMap(({ properties }) =>
      [...String(properties["set:html"]).matchAll(/ id="([^"]+)"/g)].map(([, id]) => id),
    );
    expect(ids.length).toBeGreaterThan(1);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("stops the build when the diagram can't be read", () => {
    expect(() => draw("flowchart TB\n  a[First --> b")).toThrow(/line 2/);
  });
});
