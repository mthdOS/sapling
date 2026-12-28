import type { APIRoute } from "astro";
import { DARK_ICON } from "../icons";
import { drawIcon } from "../lib/icon";

/** The tab's icon in Safari, for a light or a dark theme. */
export const GET: APIRoute = async ({ url }) =>
  new Response(await drawIcon(url.pathname === `/${DARK_ICON}` ? "dark" : "light"), {
    headers: { "Content-Type": "image/png" },
  });
