import type { APIRoute } from "astro";
import { drawCard } from "../lib/card";
import { pages } from "../lib/pages";
import type { Page } from "../lib/read";
import { shareText } from "../lib/share";

export function getStaticPaths() {
  return pages.map((page) => ({ params: { name: page.name }, props: { page } }));
}

/** The image an app shows when someone shares a link to the page. */
export const GET: APIRoute<{ page: Page }> = async ({ props }) =>
  new Response(await drawCard(shareText(props.page)), { headers: { "Content-Type": "image/png" } });
