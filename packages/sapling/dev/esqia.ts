import { withEsqia } from "esqia/next";
import remarkEsqia from "esqia/remark";
import path from "node:path";
import type { RemarkPlugin } from "@astrojs/markdown-remark";
import type { Plugin } from "vite";
import { REFRESH } from "./names";

/** What `/` inserts in the editor, besides headings, lists and code. */
const snippets = [
  { name: "Demo", source: '<Demo name="button" />' },
  { name: "Note", source: "<Note>\n  Say the one thing a reader would trip over.\n</Note>" },
];

/** Marks where each block sits in its file. It has to run after every other remark plugin. */
// Both types describe the same Markdown tree, but TypeScript treats them as different.
export const markBlocks = remarkEsqia as RemarkPlugin;

/**
 * Starts the server that saves edits, and returns its address for Vite's `define`.
 *
 * Esqia is published for Next.js, but the only Next.js part is how that address reaches the browser: `withEsqia`
 * returns it as `env`, which Next.js would inline. Here Vite inlines it.
 */
export function startEditor(): Record<string, string> {
  // `withEsqia` does nothing under any other value.
  Object.assign(process.env, { NODE_ENV: "development" });
  // Matches the smart punctuation Astro applies, so the caret lands where the reader clicked.
  const { env = {} } = withEsqia({} as { env?: Record<string, string> }, {
    snippets,
    smartypants: {},
  });
  return Object.fromEntries(
    Object.entries(env).map(([name, value]) => [`process.env.${name}`, JSON.stringify(value)]),
  );
}

/**
 * Astro reloads the whole page when a content file changes, which would close the editor on every save. This tells
 * the page instead, and `refresh.ts` swaps in the blocks that changed.
 */
export function refreshContent(root: string): Plugin {
  const folder = path.join(root, "content");
  return {
    name: "refresh-content",
    hotUpdate: {
      order: "pre",
      handler({ file, modules, server, timestamp, type }) {
        if (type !== "update" || !file.startsWith(folder) || !file.endsWith(".mdx")) return;
        const { name, moduleGraph, hot } = this.environment;
        for (const module of modules)
          moduleGraph.invalidateModule(module, new Set(), timestamp, true);
        if (name === "ssr") {
          hot.send({ type: "full-reload" });
          server.environments.client.hot.send(REFRESH);
        }
        return [];
      },
    },
  };
}
