import GithubSlugger from "github-slugger";
import { toString } from "mdast-util-to-string";
import remarkGfm from "remark-gfm";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { visit } from "unist-util-visit";
import { STAGE } from "../../dev/names";
import type { Site } from "./site";

export interface Heading {
  depth: 2 | 3;
  id: string;
  text: string;
}

export interface Parsed {
  /** The `#` heading. */
  title: string;
  /** The first paragraph under it. */
  description: string;
  /** Every `##` and `###`, in order. */
  headings: Heading[];
  /** Every link target, as written. */
  links: string[];
}

const parser = unified().use(remarkParse).use(remarkMdx).use(remarkGfm);

/** Reads what the navigation, search and outline need from a page's own Markdown, so no page repeats it as metadata. */
export function parse(source: string): Parsed {
  const tree = parser.parse(source);
  const [first, second] = tree.children;
  if (first?.type !== "heading" || first.depth !== 1) {
    throw new Error("Start the page with its title, as in `# Install`.");
  }
  if (second?.type !== "paragraph") {
    throw new Error("Follow the title with one paragraph that says what the page is for.");
  }

  // The same slugger over the same headings as Astro, so the ids match the rendered page.
  const slugger = new GithubSlugger();
  const headings: Heading[] = [];
  const links: string[] = [];
  visit(tree, (node) => {
    if (node.type === "link") links.push(node.url);
    if (node.type !== "heading") return;
    const text = toString(node);
    const id = slugger.slug(text);
    if (node.depth === 2 || node.depth === 3) headings.push({ depth: node.depth, id, text });
  });

  return { title: toString(first), description: toString(second), headings, links };
}

export interface Page extends Parsed {
  product: string;
  /** The heading in the navigation it sits under. */
  section: string;
  href: string;
  /** The address of its plain Markdown. */
  markdown: string;
  /** Its file in `content/`, without the extension. */
  key: string;
  /** The Markdown as written. */
  source: string;
}

/** Addresses that the framework serves itself. */
const RESERVED = new Set(["/404", STAGE]);

/**
 * A site about one product serves it from the root, so its pages are at `/<name>`. With several, each product has its
 * own folder in the address: `/<product>/<name>`.
 */
function addressOf(product: string, name: string, alone: boolean): string {
  const path = [alone ? "" : product, name === "index" ? "" : name].filter(Boolean).join("/");
  const href = `/${path}`;
  if (RESERVED.has(href)) {
    throw new Error(`Sapling uses the address ${href} itself. Choose another name.`);
  }
  return href;
}

/**
 * Every page in reading order. `files` maps `<product>/<name>` to its Markdown. Throws when `docs.config.ts` and
 * the files disagree, so a page can neither go missing nor sit in the folder unseen.
 */
export function readPages({ products }: Site, files: ReadonlyMap<string, string>): Page[] {
  const unlisted = new Set(files.keys());
  const alone = Object.keys(products).length === 1;
  for (const [product, { sections }] of Object.entries(products)) {
    if (!Object.values(sections).flat().includes("index")) {
      throw new Error(
        `docs.config.ts lists no "index" under ${product}. Add it: it is the product's first page.`,
      );
    }
  }
  const pages = Object.entries(products).flatMap(([product, { sections }]) =>
    Object.entries(sections).flatMap(([section, names]) =>
      names.map((name) => {
        const key = `${product}/${name}`;
        const source = files.get(key);
        if (source === undefined || !unlisted.delete(key)) {
          throw new Error(
            `docs.config.ts lists "${name}" under ${product}, but content/${key}.mdx is missing or listed twice.`,
          );
        }
        try {
          const href = addressOf(product, name, alone);
          const markdown = href === "/" ? "/index.md" : `${href}.md`;
          return { ...parse(source), product, section, href, markdown, source, key };
        } catch (error) {
          const reason = error instanceof Error ? error.message : String(error);
          throw new Error(`content/${key}.mdx: ${reason}`, { cause: error });
        }
      }),
    ),
  );
  const [stray] = unlisted;
  if (stray) {
    throw new Error(
      `content/${stray}.mdx is not in docs.config.ts. Add it to one of its product's sections.`,
    );
  }
  return pages;
}

/** Throws for links between pages that go nowhere, naming each one. */
export function checkLinks(pages: Page[]): void {
  const addresses = new Set([
    "/",
    ...pages.flatMap(({ href, markdown, headings }) => [
      href,
      markdown,
      ...headings.map(({ id }) => `${href}#${id}`),
    ]),
  ]);
  const broken = pages.flatMap(({ href, links }) =>
    links
      .filter((link) => link.startsWith("/") || link.startsWith("#"))
      .filter((link) => !addresses.has(link.startsWith("#") ? href + link : link))
      .map((link) => `${href} links to ${link}`),
  );
  if (broken.length > 0) throw new Error(`Links that go nowhere:\n${broken.join("\n")}`);
}
