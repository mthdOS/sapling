import type { APIRoute } from "astro";
import { demoSource } from "../lib/demos";
import { toMarkdown } from "../lib/markdown";
import { pages } from "../lib/pages";
import type { Page } from "../lib/read";

export function getStaticPaths() {
  return pages.map((page) => ({
    params: { slug: page.markdown.slice(1, -".md".length) },
    props: { page },
  }));
}

/** The same page as plain Markdown, for reading outside a browser and for agents. */
export const GET: APIRoute<{ page: Page }> = ({ props }) =>
  new Response(toMarkdown(props.page.source, demoSource), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
