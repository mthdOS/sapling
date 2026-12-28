import type { APIRoute } from "astro";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import site from "@site/docs.config";
import { Favicon } from "../components/favicon";
import { only } from "../lib/pages";

const logo = only && site.products[only.id]?.logo;

export const GET: APIRoute = () =>
  new Response(renderToStaticMarkup(createElement(Favicon, { logo })), {
    headers: { "Content-Type": "image/svg+xml" },
  });
