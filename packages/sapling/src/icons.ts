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

const SVG = "favicon.svg";
export const DARK_ICON = "favicon-dark.png";
/** Safari can't follow the theme inside an SVG, so it gets a PNG for each. See `components/icons.astro`. */
const SAFARI = ["favicon-light.png", DARK_ICON];

const missing = (publicDir: URL) => (file: string) => !existsSync(new URL(file, publicDir));

/** The tab icons to draw from the site's logo. A site's own file wins. */
export function drawnIcons(publicDir: URL): string[] {
  // Drawn PNGs would show the logo in Safari and the site's own icon everywhere else.
  if (!missing(publicDir)(SVG)) return [];
  return [SVG, ...SAFARI].filter(missing(publicDir));
}

/** Whether there is a PNG for each theme, drawn or the site's own. */
export function followsInSafari(publicDir: URL): boolean {
  return missing(publicDir)(SVG) || !SAFARI.some(missing(publicDir));
}

/** Links for the icon files that are in the site's `public/`. */
export function iconLinks(publicDir: URL): Link[] {
  return Object.entries(LINKS)
    .filter(([file]) => existsSync(new URL(file, publicDir)))
    .map(([file, link]) => ({ ...link, href: `/${file}` }));
}
