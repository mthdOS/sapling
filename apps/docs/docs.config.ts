import type { Site } from "@method/sapling";
import { Sapling } from "@method/sapling/logo";

/**
 * Each name under `sections` is a file in `content/`: `edit` is `content/edit.mdx`, served at `/edit`. `index` is the
 * first page, at `/`.
 */
const site: Site = {
  name: "Sapling",
  logo: Sapling,
  github: "mthdOS/sapling",
  tangled: "method.tngl.sh/sapling",
  share: {
    title: "The docs framework by Method Computer",
    description: "Write pages in Markdown and edit them on the page.",
  },
  sections: {
    Start: ["index", "sites", "edit"],
    Write: ["pages", "blocks", "style"],
    Build: ["config", "preview", "deploy"],
  },
};

export default site;
