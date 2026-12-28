/** Every page has a second address that shows its Markdown: `/edit` and `/edit/markdown`. */
const MARKDOWN = /\/markdown\/?$/;

export const isMarkdown = (pathname: string): boolean => MARKDOWN.test(pathname);

/** The page's own address, from that or from the address of its Markdown. */
export const pageOf = (pathname: string): string =>
  pathname.replace(MARKDOWN, "").replace(/\/$/, "") || "/";

export const markdownOf = (href: string): string => `${href === "/" ? "" : href}/markdown`;

/** Files for coding agents: a list of the pages, and every page in one text. */
export const PAGE_LIST = "/llms.txt";
export const FULL_TEXT = "/llms-full.txt";
