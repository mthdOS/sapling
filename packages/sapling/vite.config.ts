import { defineConfig } from "vite-plus";

export default defineConfig({
  // Astro makes this module only while it builds a site. The tests need a file in its place to replace.
  resolve: {
    alias: { "astro:transitions/client": "astro/virtual-modules/transitions-swap-functions.js" },
  },
});
