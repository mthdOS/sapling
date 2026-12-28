import type { ComponentType } from "react";

/** The shape of `docs.config.ts`. */
export interface Site {
  /** Whose site it is. Screen readers say it for the logo. */
  name: string;
  /** Text beside the logo in the header. Left out, a site with its own product logo shows the product's name. */
  logoText?: string;
  /** The home page's heading, "Documentation" unless set. A site about one product opens on its first page instead. */
  title?: string;
  /** The line under that heading. */
  description?: string;
  /**
   * Keyed by folder name in `content/`. One product is served from the root of the site. With several, the folder name
   * is the first part of the address.
   */
  products: Record<string, Product>;
}

export interface Product {
  name: string;
  /** Drawn beside the name, on the home page or, with one product, in the header. `size` is in pixels. */
  logo?: ComponentType<{ size: number }>;
  /** One sentence for the home page. */
  description?: string;
  /** Headings in the navigation, each with its pages in reading order. */
  sections: Record<string, string[]>;
}
