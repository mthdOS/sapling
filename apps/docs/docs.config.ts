import type { Site } from "@method/sapling";
import { Sapling } from "@method/sapling/logo";

/**
 * What the site documents. Each name under `sections` is a file in `content/sapling/`: `edit` is
 * `content/sapling/edit.mdx`, served at `/edit`. `index` is the first page, at `/`.
 */
const site: Site = {
  name: "Sapling",
  products: {
    sapling: {
      name: "Sapling",
      logo: Sapling,
      sections: {
        Start: ["index", "sites", "edit"],
        Write: ["pages", "blocks", "style"],
        Build: ["config", "products", "preview", "deploy"],
      },
    },
  },
};

export default site;
