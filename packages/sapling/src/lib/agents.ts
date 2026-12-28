import { FULL_TEXT } from "./address";
import { replaceLinks, type Page } from "./read";

/** Turns a path on the site into the address to print. It is full once `astro.config.ts` sets `site`. */
export type Address = (path: string) => string;

export const addressOn =
  (site?: URL): Address =>
  (path) =>
    site ? new URL(path, site).href : path;

/** Every page with a link to its Markdown and what it is for, in the format of llmstxt.org. */
export function listPages(name: string, pages: Page[], address: Address): string {
  const oneLine = (text: string) => text.replace(/\s+/g, " ");
  const intro = pages.find(({ href }) => href === "/")?.description ?? "";
  const sections = [...new Set(pages.map(({ section }) => section))].map((title) => {
    const links = pages
      .filter(({ section }) => section === title)
      .map((page) => `- [${page.title}](${address(page.markdown)}): ${oneLine(page.description)}`);
    return `## ${title}\n\n${links.join("\n")}`;
  });
  return [
    `# ${name}`,
    `> ${oneLine(intro)}`,
    ...sections,
    // An agent may skip a section with this name when it is short of room.
    `## Optional\n\n- [All pages in one file](${address(FULL_TEXT)}): For a tool that can't follow links.`,
  ]
    .join("\n\n")
    .concat("\n");
}

/** Every page in one text. Links between pages lead to their Markdown, because the text is read away from the site. */
export function joinPages(pages: Page[], textOf: (page: Page) => string, address: Address): string {
  const files = new Map(pages.map(({ href, markdown }) => [href, markdown]));
  return pages
    .map((page) =>
      replaceLinks(textOf(page), (link) => {
        if (!/^[/#]/.test(link)) return link;
        const [path = "", hash] = link.split("#");
        const file = files.get(path || page.href) ?? path;
        return address(hash === undefined ? file : `${file}#${hash}`);
      }).trim(),
    )
    .join("\n\n---\n\n")
    .concat("\n");
}
