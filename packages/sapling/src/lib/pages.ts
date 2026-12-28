import type { MDXInstance } from "astro";
import site from "@site/docs.config";
import { checkLinks, readPages, type Page } from "./read";

/** A page as the navigation and search show it. */
export type Entry = Pick<Page, "title" | "href" | "description" | "headings">;

/** A product with its navigation, as plain data that can cross to the browser. */
export interface Guide {
  id: string;
  name: string;
  description: string;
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
    href: `/${id}`,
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

/** The compiled page, ready to render as a component. */
export async function contentOf({ href }: Page): Promise<MDXInstance<object>["Content"]> {
  const key = href.slice(1);
  const load = loaders.get(key) ?? loaders.get(`${key}/index`);
  if (!load) throw new Error(`No file for ${href} in content.`);
  return (await load()).Content;
}
