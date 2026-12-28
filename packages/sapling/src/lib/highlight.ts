import type { Root } from "hast";
import { toString } from "mdast-util-to-string";
import { highlight } from "sugar-high";
import { lang } from "sugar-high/lang";
import { visit } from "unist-util-visit";
import { drawDiagram } from "./diagram";
import { MANAGERS, translate } from "./managers";

/**
 * A rehype plugin that colours every fence with Sugar High. The colours are the `--sh-*` properties in
 * `styles/prose.css`. A fence with no language, or one Sugar High doesn't know, stays plain text.
 * A `mermaid` fence becomes the diagram it describes, and an `npm` fence gets a command for each package manager.
 */
export function highlightFences() {
  return (tree: Root): void => {
    let diagrams = 0;
    visit(tree, "element", (pre) => {
      const [code] = pre.children;
      if (pre.tagName !== "pre" || code?.type !== "element" || code.tagName !== "code") return;
      const name = /\blanguage-(\S+)/.exec(String(code.properties.className))?.[1] ?? "";
      if (name === "mermaid") {
        diagrams += 1;
        pre.tagName = "figure";
        pre.properties = { "set:html": drawDiagram(toString(code), `diagram-${diagrams}`) };
        pre.children = [];
        return;
      }
      if (name === "npm") {
        pre.properties = { "data-managers": "", tabindex: "0" };
        pre.children = MANAGERS.map((manager) => {
          const command = translate(toString(code).trimEnd(), manager);
          return {
            type: "element",
            tagName: "code",
            properties: {
              "data-manager": manager,
              "set:html": highlight(command, { lang: lang("bash") }),
            },
            children: [],
          };
        });
        return;
      }
      const html = highlight(toString(code).trimEnd(), { lang: lang(name) ?? "plaintext" });
      // The same directive as in an Astro component, so the HTML goes in as it is.
      code.properties["set:html"] = html;
      code.children = [];
      // A long line scrolls sideways, and the keyboard can only scroll what takes focus.
      pre.properties.tabindex = "0";
    });
  };
}
