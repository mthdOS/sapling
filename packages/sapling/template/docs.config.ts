import type { Site } from "@method/sapling";

/**
 * What the site documents. Each product is a folder in `content/`, and each name under `sections` is a file in it:
 * `quickstart` is `content/guide/quickstart.mdx`, served at `/guide/quickstart`. `index` is the product's first page.
 */
const site: Site = {
  name: "Method",
  title: "Documentation",
  description: "What this documents, in one sentence.",
  products: {
    guide: {
      name: "Guide",
      description: "What a reader can do with it.",
      sections: {
        Start: ["index", "quickstart"],
        Write: ["blocks"],
      },
    },
  },
};

export default site;
