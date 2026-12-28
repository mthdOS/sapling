import { createRequire } from "node:module";

/**
 * Takumi draws with a native file, which can't be bundled into a site's build. It is loaded from where the framework
 * is installed instead, which `index.ts` sets.
 */
export const { measure, render } = createRequire(import.meta.env.SAPLING_URL)(
  "takumi-js",
) as typeof import("takumi-js");
