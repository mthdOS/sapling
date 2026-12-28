import { defineConfig } from "vite-plus";

// Never formatted or linted here.
const ignored = [
  // Has its own checks.
  "compose/**",
  "**/AGENTS.md",
  // Docs pages are edited in the browser, which writes them in its own format.
  "apps/*/content/**",
  "packages/sapling/template/content/**",
];

export default defineConfig({
  fmt: {
    ignorePatterns: ignored,
  },
  lint: {
    ignorePatterns: ignored,
    plugins: ["typescript", "import", "unicorn", "react"],
    categories: { correctness: "error" },
    rules: {
      "import/no-cycle": "error",
      "import/no-duplicates": "warn",
      "typescript/no-explicit-any": "warn",
    },
  },
});
