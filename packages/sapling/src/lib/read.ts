import GithubSlugger from "github-slugger";
import type { Root } from "mdast";
import { toString } from "mdast-util-to-string";
import remarkGfm from "remark-gfm";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { visit } from "unist-util-visit";
import { STAGE } from "../../dev/names";
import { FULL_TEXT, markdownOf, PAGE_LIST } from "./address";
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
const plainParser = unified().use(remarkParse).use(remarkGfm);

/** Every `##` and `###`, with where it starts in the text. */
function headingsOf(tree: Root): (Heading & { start: number })[] {
  // The same slugger over the same headings as Astro, so the ids match the rendered page.
  const slugger = new GithubSlugger();
  const headings: (Heading & { start: number })[] = [];
  visit(tree, "heading", ({ children, depth, position }) => {
    const text = toString(children);
    const id = slugger.slug(text);
    if (depth === 2 || depth === 3) {
      headings.push({ depth, id, text, start: position?.start.offset ?? 0 });
    }
  });
  return headings;
}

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

  const headings = headingsOf(tree).map(({ depth, id, text }) => ({ depth, id, text }));
  const links: string[] = [];
  visit(tree, "link", ({ url }) => void links.push(url));

  return { title: toString(first), description: toString(second), headings, links };
}

/**
 * Splits plain Markdown before each `##` and `###`. A part has the id its heading has on the page, and what comes before
 * the first heading has none.
 */
export function splitAtHeadings(markdown: string): { id?: string; text: string }[] {
  const headings = headingsOf(plainParser.parse(markdown));
  return [
    { text: markdown.slice(0, headings[0]?.start) },
    ...headings.map(({ id, start }, index) => ({
      id,
      text: markdown.slice(start, headings[index + 1]?.start),
    })),
  ];
}

/** Changes where the links in plain Markdown lead, and nothing else. */
export function replaceLinks(markdown: string, change: (url: string) => string): string {
  const parts: string[] = [];
  let done = 0;
  visit(plainParser.parse(markdown), "link", ({ children, position, url }) => {
    // The address comes after the text, which may contain it too.
    const start = markdown.indexOf(url, children.at(-1)?.position?.end.offset);
    if (start < 0 || start >= (position?.end.offset ?? 0)) return;
    parts.push(markdown.slice(done, start), change(url));
    done = start + url.length;
  });
  return parts.join("") + markdown.slice(done);
}

export interface Page extends Parsed {
  /** Its file in `content/`, without the extension. */
  name: string;
  /** The heading in the navigation it sits under. */
  section: string;
  href: string;
  /** The address of its plain Markdown. */
  markdown: string;
  /** The Markdown as written. */
  source: string;
}

/** Addresses that the framework serves itself. */
const RESERVED = new Set(["/404", markdownOf("/"), STAGE]);

function addressOf(name: string): string {
  const href = name === "index" ? "/" : `/${name}`;
  if (RESERVED.has(href)) {
    throw new Error(`Sapling uses the address ${href} itself. Choose another name.`);
  }
  return href;
}

/**
 * Every page in reading order. `files` maps a page's name to its Markdown. Throws when `docs.config.ts` and the files
 * disagree, so a page can neither go missing nor sit in the folder unseen.
 */
export function readPages({ sections }: Site, files: ReadonlyMap<string, string>): Page[] {
  if (!Object.values(sections).flat().includes("index")) {
    throw new Error(
      'docs.config.ts lists no "index". Add it: it is the first page, served at `/`.',
    );
  }
  const unlisted = new Set(files.keys());
  const pages = Object.entries(sections).flatMap(([section, names]) =>
    names.map((name) => {
      const source = files.get(name);
      if (source === undefined || !unlisted.delete(name)) {
        throw new Error(
          `docs.config.ts lists "${name}", but content/${name}.mdx is missing or listed twice.`,
        );
      }
      try {
        const markdown = `/${name}.md`;
        return { ...parse(source), name, section, href: addressOf(name), markdown, source };
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        throw new Error(`content/${name}.mdx: ${reason}`, { cause: error });
      }
    }),
  );
  const [stray] = unlisted;
  if (stray) {
    throw new Error(
      `content/${stray}.mdx is not in docs.config.ts. Add it to one of the sections.`,
    );
  }
  return pages;
}

/** Throws for links between pages that go nowhere, naming each one. */
export function checkLinks(pages: Page[]): void {
  const addresses = new Set([
    PAGE_LIST,
    FULL_TEXT,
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
