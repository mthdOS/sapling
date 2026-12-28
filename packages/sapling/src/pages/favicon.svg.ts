import type { APIRoute } from "astro";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Favicon } from "../components/favicon";

export const GET: APIRoute = () =>
  new Response(renderToStaticMarkup(createElement(Favicon)), {
    headers: { "Content-Type": "image/svg+xml" },
  });
