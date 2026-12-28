import type { MDXInstance } from "astro";
import site from "@site/docs.config";
import { checkLinks, readPages, type Page } from "./read";

/** A page as the navigation and search show it. */
export type Entry = Pick<Page, "title" | "href" | "description" | "headings">;

/** A product with its navigation, as plain data that can cross to the browser. */
export interface Guide {
  id: string;
  name: string;
  description?: string;
  href: string;
  sections: { title: string; pages: Entry[] }[];
}

const sources = import.meta.glob<string>("@site/content/*/*.mdx", {
  eager: true,
  import: "default",
  query: "?raw",
});
const modules = import.meta.glob<MDXInstance<object>>("@site/content/*/*.mdx");

const PATH = /content\/([^/]+\/[^/]+)\.mdx$/;
const byPage = <T>(files: Record<string, T>): Map<string, T> =>
  new Map(Object.entries(files).map(([file, value]) => [PATH.exec(file)?.[1] ?? file, value]));

const loaders = byPage(modules);

export const pages: Page[] = readPages(site, byPage(sources));

// Only a build stops for a dead link. While writing, the page a link names may not exist yet.
if (import.meta.env.PROD) checkLinks(pages);

export const guides: Guide[] = Object.entries(site.products).map(
  ([id, { name, description, sections }]) => ({
    id,
    name,
    description,
    // `readPages` makes sure there is one.
    href: pages.find((page) => page.key === `${id}/index`)?.href ?? "/",
    sections: Object.keys(sections).map((title) => ({
      title,
      pages: pages
        .filter((page) => page.product === id && page.section === title)
        .map((page) => ({
          title: page.title,
          href: page.href,
          description: page.description,
          headings: page.headings,
        })),
    })),
  }),
);

/** The product of a site that has just one, which is served from `/`. */
export const only: Guide | undefined = guides.length === 1 ? guides[0] : undefined;

/** The compiled page, ready to render as a component. */
export async function contentOf({ key }: Page): Promise<MDXInstance<object>["Content"]> {
  const load = loaders.get(key);
  if (!load) throw new Error(`No file at content/${key}.mdx.`);
  return (await load()).Content;
}
