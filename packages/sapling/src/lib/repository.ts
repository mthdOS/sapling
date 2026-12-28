import site from "@site/docs.config";
import { readRepository } from "./github";

/** The site's repository, if it names one. Its stars and latest release are read once, when the site is built. */
export const repository = site.github ? await readRepository(site.github) : undefined;
