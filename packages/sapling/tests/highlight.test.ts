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
