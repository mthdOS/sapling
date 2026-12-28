import { existsSync } from "node:fs";

/** Attributes for a `<link>` in the page's head. */
type Link = Record<string, string>;

/**
 * Icon files a site can put in `public/`, and how a page links to each. The tab sizes are `alternate`, because they
 * can't follow the theme: they are for browsers that can't show `/favicon.svg`.
 */
const LINKS: Record<string, Link> = {
  "favicon-16x16.png": { rel: "alternate icon", type: "image/png", sizes: "16x16" },
  "favicon-32x32.png": { rel: "alternate icon", type: "image/png", sizes: "32x32" },
  "favicon-96x96.png": { rel: "alternate icon", type: "image/png", sizes: "96x96" },
  "apple-touch-icon.png": { rel: "apple-touch-icon", sizes: "180x180" },
  "site.webmanifest": { rel: "manifest" },
};

/** Links for the icon files that are in the site's `public/`. */
export function iconLinks(publicDir: URL): Link[] {
  return Object.entries(LINKS)
    .filter(([file]) => existsSync(new URL(file, publicDir)))
    .map(([file, link]) => ({ ...link, href: `/${file}` }));
}
