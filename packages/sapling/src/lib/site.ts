import type { ComponentType } from "react";

/** The shape of `docs.config.ts`. */
export interface Site {
  /** Whose site it is. Screen readers say it for the logo. */
  name: string;
  /** Text beside the logo, such as "Docs". Leave it out to show the logo alone. */
  logoText?: string;
  /** The home page's heading. */
  title: string;
  /** The line under that heading. */
  description: string;
  /** Keyed by folder name in `content/`, which is also the first part of the address. */
  products: Record<string, Product>;
}

export interface Product {
  name: string;
  /** Drawn beside the name on the home page. `size` is in pixels. */
  logo?: ComponentType<{ size: number }>;
  /** One sentence for the home page. */
  description: string;
  /** Headings in the navigation, each with its pages in reading order. */
  sections: Record<string, string[]>;
}
