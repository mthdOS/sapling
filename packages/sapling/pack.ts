/**
 * Writes the npm package `@mthd/sapling` to `dist/sapling`, ready for `npm publish`.
 *
 * Inside this repository the package is `@method/sapling`, a scope that belongs to someone else on npm, so the copy gets
 * the published name. Pages and components ship as source, because Astro compiles them with the site.
 * What Node runs on its own, the integration and the `sapling` command, is compiled.
 */
import {
  cpSync,
  globSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { build, type InlineConfig } from "vite-plus/pack";
import { LEFTOVERS } from "./create";
import manifest from "./package.json" with { type: "json" };

const HERE = import.meta.dirname;
const OUT = path.join(HERE, "../../dist/sapling");

const NAMES: [RegExp, string][] = [
  // Esqia is copied in below, so Vite reads it as part of Sapling.
  [/,\s*[`"]@method\/sapling > esqia[`"]/g, ""],
  [/(?<=from\s*")esqia(?=")/g, "../vendor/esqia/index.js"],
  [/(?<=from\s*")esqia\/(next|remark)(?=")/g, "../vendor/esqia/$1.js"],
  [/@method\/sapling\b/g, "@mthd/sapling"],
  [/\bbun run\b/g, "npm run"],
  [/^.*`\/stageshow`.*\n\n/gm, ""],
];

const read = (file: string): string => readFileSync(file, "utf8");
const writeJson = (file: string, value: unknown): void =>
  writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
const outside = (all: Record<string, string>): Record<string, string> =>
  Object.fromEntries(Object.entries(all).filter(([, range]) => !range.startsWith("workspace:")));

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
for (const folder of ["src", "dev", "template"]) {
  cpSync(path.join(HERE, folder), path.join(OUT, folder), {
    recursive: true,
    filter: (file) => !LEFTOVERS.has(path.basename(file)),
  });
}
// The `/stageshow` preview is for work on Sapling itself.
for (const file of ["frames.tsx", "stage.astro", "stage.css", "stage.tsx"])
  rmSync(path.join(OUT, "dev", file));

const compile: InlineConfig = {
  config: false,
  format: "esm",
  platform: "node",
  target: "node22",
  minify: true,
  clean: false,
  outExtensions: () => ({ js: ".js", dts: ".d.ts" }),
  logLevel: "error",
};
// Both stay in `src/`, because the integration finds the pages and components next to itself.
await build({
  ...compile,
  cwd: HERE,
  entry: { index: "src/index.ts", logo: "src/components/sapling.tsx" },
  outDir: path.join(OUT, "src"),
  dts: true,
  deps: { neverBundle: [/^[^./]/] },
});
rmSync(path.join(OUT, "src/index.ts"));
// The build names a type file after its source, not after its entry.
renameSync(path.join(OUT, "src/sapling.d.ts"), path.join(OUT, "src/logo.d.ts"));
await build({
  ...compile,
  cwd: HERE,
  entry: { cli: "cli.ts" },
  outDir: OUT,
  dts: false,
  // Leaves out the part of `create.ts` that runs as this repository's own command.
  define: { "import.meta.main": "false" },
});

for (const file of globSync("**/*.{astro,css,js,md,mdx,ts,tsx}", { cwd: OUT })) {
  const target = path.join(OUT, file);
  writeFileSync(
    target,
    NAMES.reduce((text, [from, to]) => text.replaceAll(from, to), read(target)),
  );
}

// A relative import that leaves the package works here and fails for everyone else.
for (const file of globSync("{src,dev}/**/*.{astro,css,js,ts,tsx}", { cwd: OUT })) {
  const target = path.join(OUT, file);
  for (const [, to = ""] of read(target).matchAll(/(?:from|import)\s*\(?["'](\.[^"']+)["']/g)) {
    const inside = path.relative(OUT, path.resolve(path.dirname(target), to));
    if (inside.startsWith(".."))
      throw new Error(`${file} imports ${to}, which isn't in the package.`);
  }
}

// Esqia asks for Next.js as a peer, which would add 300 MB to every site. Sapling doesn't use that part, so it ships
// Esqia's files, under Esqia's own license, and depends on what they import.
const esqia = path.join(HERE, "node_modules/esqia");
cpSync(path.join(esqia, "dist"), path.join(OUT, "vendor/esqia"), { recursive: true });
cpSync(path.join(esqia, "LICENSE.md"), path.join(OUT, "vendor/esqia/LICENSE.md"));
const { esqia: _, ...dependencies } = outside(manifest.dependencies);
const { dependencies: editor } = JSON.parse(read(path.join(esqia, "package.json"))) as {
  dependencies: Record<string, string>;
};

const template = JSON.parse(read(path.join(HERE, "template/package.json"))) as typeof manifest;
writeJson(path.join(OUT, "template/package.json"), {
  name: "template",
  version: "0.0.0",
  private: true,
  type: "module",
  scripts: {
    dev: "astro dev",
    build: "astro build",
    preview: "astro preview",
    "check:types": "astro sync && tsc --noEmit",
  },
  dependencies: {
    ...outside(template.dependencies),
    "@mthd/sapling": `^${manifest.version}`,
  },
  devDependencies: outside(template.devDependencies),
});

cpSync(path.join(HERE, "LICENSE-ICONS.md"), path.join(OUT, "LICENSE-ICONS.md"));
cpSync(path.join(HERE, "npm.md"), path.join(OUT, "README.md"));
cpSync(path.join(HERE, "../../LICENSE"), path.join(OUT, "LICENSE"));
writeJson(path.join(OUT, "package.json"), {
  name: "@mthd/sapling",
  version: manifest.version,
  description: "A docs framework for Astro: write MDX, and edit it in the browser.",
  keywords: ["astro", "astro-integration", "docs", "documentation", "mdx", "withastro"],
  homepage: "https://sapling.method.computer",
  license: "MIT",
  repository: {
    type: "git",
    url: "git+https://tangled.org/did:plc:neimuwoakw4fgx5alfzrz7gj",
    directory: "packages/sapling",
  },
  bin: { sapling: "cli.js" },
  type: "module",
  exports: {
    ".": { types: "./src/index.d.ts", default: "./src/index.js" },
    "./logo": { types: "./src/logo.d.ts", default: "./src/logo.js" },
    "./package.json": "./package.json",
  },
  dependencies: { ...editor, ...dependencies },
  peerDependencies: manifest.peerDependencies,
  publishConfig: { access: "public" },
});
