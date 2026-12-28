import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { unified } from "@astrojs/markdown-remark";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import type { AstroIntegration } from "astro";
import { markBlocks, refreshContent, startEditor } from "../dev/esqia";
import { STAGE } from "../dev/names";
import { drawnIcons, followsInSafari, iconLinks } from "./icons";
import { FULL_TEXT, PAGE_LIST } from "./lib/address";
import { highlightFences } from "./lib/highlight";

export type { Site } from "./lib/site";

const here = (file: string): string => fileURLToPath(new URL(file, import.meta.url));

const ROUTES = {
  "/404": "./pages/404.astro",
  "/[...slug]": "./pages/[...slug].astro",
  "/[...slug].md": "./pages/[...slug].md.ts",
  "/cards/[name].png": "./pages/card.png.ts",
  [PAGE_LIST]: "./pages/llms.txt.ts",
  [FULL_TEXT]: "./pages/llms-full.txt.ts",
};

/**
 * Sapling, the docs framework, as one Astro integration. The project it is added to holds only what differs between sites:
 * `docs.config.ts`, `content/` and `demos/`.
 *
 * In development it adds an editor that saves to the MDX files (Esqia) and notes for a coding agent (Agentation). In
 * Sapling's own repository it also adds a preview at `/stageshow`. A build has none of them.
 */
export function sapling(): AstroIntegration {
  return {
    name: "@method/sapling",
    hooks: {
      "astro:config:setup": ({ command, config, injectRoute, injectScript, updateConfig }) => {
        const root = fileURLToPath(config.root);
        for (const [pattern, file] of Object.entries(ROUTES)) {
          injectRoute({ pattern, entrypoint: here(file) });
        }

        for (const file of drawnIcons(config.publicDir)) {
          const type = file.endsWith(".svg") ? "svg" : "png";
          injectRoute({ pattern: `/${file}`, entrypoint: here(`./pages/favicon.${type}.ts`) });
        }

        const dev = command === "dev";
        if (dev) {
          // The npm package leaves the preview out: see `pack.ts`.
          const stage = here("../dev/stage.astro");
          if (existsSync(stage)) injectRoute({ pattern: STAGE, entrypoint: stage });
          injectScript("page", `import ${JSON.stringify(here("../dev/tools.tsx"))};`);
        }

        updateConfig({
          integrations: [react(), mdx()],
          // The editor and notes buttons take the corners it would cover.
          devToolbar: { enabled: false },
          markdown: {
            // Remark rather than Astro's default processor, because Esqia's half of the pipeline is a remark plugin.
            processor: unified({
              remarkPlugins: dev ? [markBlocks] : [],
              rehypePlugins: [highlightFences],
            }),
            // Sugar High colours the code instead of Astro's own highlighter.
            syntaxHighlight: false,
          },
          prefetch: { prefetchAll: true, defaultStrategy: "hover" },
          vite: {
            define: {
              "import.meta.env.SAPLING_URL": JSON.stringify(import.meta.url),
              "import.meta.env.SAPLING_ICONS": JSON.stringify(iconLinks(config.publicDir)),
              "import.meta.env.SAPLING_SAFARI_ICONS": JSON.stringify(
                followsInSafari(config.publicDir),
              ),
              ...(dev ? startEditor() : {}),
            },
            plugins: [tailwindcss(), dev && refreshContent(root)],
            resolve: {
              alias: { "@site": root.replace(/\/$/, "") },
              dedupe: ["react", "react-dom"],
            },
            optimizeDeps: {
              // Every island is scanned at start-up. A dependency found later would reload the page mid-visit.
              entries: ["demos/*.tsx", here("./components/*.tsx"), here("../dev/*.tsx")],
              include: [
                // Linked source of thousands of modules: bundled once, instead of one request per icon.
                "@compose/symbols/unicode",
                "react",
                "react-dom",
                "react-dom/client",
                "react/jsx-dev-runtime",
                "@method/sapling > agentation",
                "@method/sapling > esqia",
              ],
            },
          },
        });
      },
    },
  };
}
