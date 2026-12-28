import type { APIRoute } from "astro";
import docs from "@site/docs.config";
import { addressOn, listPages } from "../lib/agents";
import { pages } from "../lib/pages";

/** The list of pages that coding agents look for. */
export const GET: APIRoute = ({ site }) =>
  new Response(listPages(docs.name, pages, addressOn(site)), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
