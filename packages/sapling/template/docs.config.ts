import type { Site } from "@method/sapling";

/**
 * Each name under `sections` is a file in `content/`: `quickstart` is `content/quickstart.mdx`, served at
 * `/quickstart`. `index` is the first page, at `/`.
 */
const site: Site = {
  name: "Guide",
  sections: {
    Start: ["index", "quickstart"],
    Write: ["blocks"],
  },
};

export default site;
