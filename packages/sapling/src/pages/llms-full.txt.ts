import type { APIRoute } from "astro";
import { addressOn, joinPages } from "../lib/agents";
import { demoSource } from "../lib/demos";
import { toMarkdown } from "../lib/markdown";
import { pages } from "../lib/pages";

/** Every page in one file, for a tool that can't follow links. */
export const GET: APIRoute = ({ site }) =>
  new Response(
    joinPages(pages, ({ source }) => toMarkdown(source, demoSource), addressOn(site)),
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
