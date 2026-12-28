import type { MDXInstance } from "astro";
import site from "@site/docs.config";
import { checkLinks, readPages, type Page } from "./read";

/** A page as the navigation and search show it. */
export type Entry = Pick<Page, "title" | "href" | "description" | "headings">;

/** A heading in the navigation with its pages, as plain data that can cross to the browser. */
export interface Section {
  title: string;
  pages: Entry[];
}

const sources = import.meta.glob<string>("@site/content/*.mdx", {
  eager: true,
  import: "default",
  query: "?raw",
});
const modules = import.meta.glob<MDXInstance<object>>("@site/content/*.mdx");

const byName = <T>(files: Record<string, T>): Map<string, T> =>
  new Map(
    Object.entries(files).map(([file, value]) => [
      file.slice(file.lastIndexOf("/") + 1, -".mdx".length),
      value,
    ]),
  );

const loaders = byName(modules);

export const pages: Page[] = readPages(site, byName(sources));

// Only a build stops for a dead link. While writing, the page a link names may not exist yet.
if (import.meta.env.PROD) checkLinks(pages);

export const sections: Section[] = Object.keys(site.sections).map((title) => ({
  title,
  pages: pages
    .filter(({ section }) => section === title)
    .map(({ title, href, description, headings }) => ({ title, href, description, headings })),
}));

/** The compiled page, ready to render as a component. */
export async function contentOf({ name }: Page): Promise<MDXInstance<object>["Content"]> {
  const load = loaders.get(name);
  if (!load) throw new Error(`No file at content/${name}.mdx.`);
  return (await load()).Content;
}
