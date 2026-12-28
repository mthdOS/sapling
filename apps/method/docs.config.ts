import type { Site } from "@method/sapling";
import { Sapling } from "@method/sapling/logo";
import { Compose } from "./logos/compose";

/**
 * What the site documents. Each product is a folder in `content/`, and each name under `sections` is a file in
 * it: `install` is `content/compose/install.mdx`, served at `/compose/install`. `index` is the product's first page.
 */
const site: Site = {
  name: "Method",
  title: "Documentation",
  description: "Guides and reference for every product.",
  products: {
    compose: {
      name: "Compose",
      logo: Compose,
      description: "The design system: components, icons, typefaces and tokens.",
      sections: {
        Start: ["index", "install"],
        Foundations: ["typography", "colour", "motion", "focus"],
        Components: ["button", "menu", "tabs", "toast"],
      },
    },
    sapling: {
      name: "Sapling",
      logo: Sapling,
      description: "The docs framework: how this site works, and how to add to it.",
      sections: {
        Start: ["index", "edit"],
        Write: ["pages", "blocks", "style"],
        Build: ["products", "sites", "stageshow"],
      },
    },
  },
};

export default site;
