import type { Element, Root } from "hast";
import { describe, expect, it } from "vite-plus/test";
import { highlightFences } from "../src/lib/highlight";

/** What a fence with this language and code becomes. */
function render(language: string | undefined, code: string): { html: string; pre: Element } {
  const className = language === undefined ? undefined : [`language-${language}`];
  const pre: Element = {
    type: "element",
    tagName: "pre",
    properties: {},
    children: [
      {
        type: "element",
        tagName: "code",
        properties: { className },
        children: [{ type: "text", value: `${code}\n` }],
      },
    ],
  };
  const tree: Root = { type: "root", children: [pre] };
  highlightFences()(tree);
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

describe("a mermaid fence", () => {
  /** Two fences on one page. */
  function draw(...sources: string[]): Element[] {
    const fences = sources.map((value): Element => ({
      type: "element",
      tagName: "pre",
      properties: {},
      children: [
        {
          type: "element",
          tagName: "code",
          properties: { className: ["language-mermaid"] },
          children: [{ type: "text", value }],
        },
      ],
    }));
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
