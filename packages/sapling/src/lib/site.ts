import type { ComponentType } from "react";

/** The shape of `docs.config.ts`. */
export interface Site {
  /** What the site documents. Shown in the browser tab, and beside the logo if the site has its own. */
  name: string;
  /** Drawn in the header, the footer and the browser tab, at a `size` in pixels. The Method logo unless set. */
  logo?: ComponentType<{ size: number }>;
  /** Text beside the logo in the header, in place of `name`. */
  logoText?: string;
  /** The product's repository on GitHub, as `owner/name`. The footer links to it with its stars. */
  github?: `${string}/${string}`;
  /** What a shared link to the first page says. The site's `name` and the page's first paragraph unless set. */
  share?: { title?: string; description?: string };
  /** Headings in the navigation, each with its pages in reading order. A page is a file name in `content/`. */
  sections: Record<string, string[]>;
}
