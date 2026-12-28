import type { Site } from "@method/sapling";

/**
 * What the site documents. Each product is a folder in `content/`, and each name under `sections` is a file in it:
 * `quickstart` is `content/guide/quickstart.mdx`, served at `/quickstart`. `index` is the first page, at `/`.
 */
const site: Site = {
  name: "Method",
  products: {
    guide: {
      name: "Guide",
      sections: {
        Start: ["index", "quickstart"],
        Write: ["blocks"],
      },
    },
  },
};

export default site;
