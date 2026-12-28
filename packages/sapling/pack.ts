/**
 * Writes the npm package `@mthd/sapling` to `dist/sapling`, ready for `npm publish`.
 *
 * Inside this repository the packages are `@method/*` and `@compose/*`, scopes that belong to other people on npm, so
 * the copy gets the published names. Pages and components ship as source, because Astro compiles them with the site.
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

/** The Compose release this version of Sapling is tested with. Raise it together with the `compose` submodule. */
const COMPOSE = { "@mthd/compose": "^0.3.0" };

const NAMES: [RegExp, string][] = [
  // Esqia is copied in below, so Vite reads it as part of Sapling.
  [/,\s*[`"]@method\/sapling > esqia[`"]/g, ""],
  [/(?<=from\s*")esqia(?=")/g, "../vendor/esqia/index.js"],
  [/(?<=from\s*")esqia\/(next|remark)(?=")/g, "../vendor/esqia/$1.js"],
  [/@compose\/ui\/globals\.css/g, "@mthd/compose/styles.css"],
  [/@compose\/ui\/components\//g, "@mthd/compose/"],
  [/@compose\/ui\b/g, "@mthd/compose"],
  [/@compose\/fonts\//g, "@mthd/compose/fonts/"],
  // Compose's icons aren't on npm, so the ones Sapling draws are copied in below. Every import is in `src/components`.
  [/@compose\/symbols\/icons\/([\w-]+)/g, "../../vendor/icons/$1.js"],
  [/[`"]@compose\/symbols[`"],\s*/g, ""],
  [/@method\/sapling\b/g, "@mthd/sapling"],
  [/^.*`\/stageshow`.*\n\n/gm, ""],
  // Compose's own stylesheet names its files for Tailwind.
  [/^@source "[^"]*\/compose\/packages\/ui\/src";\n/gm, ""],
];

/** The starter's scripts run with npm. In `src`, `bun run` is the command that an `npm` fence shows for Bun. */
const STARTER: [RegExp, string][] = [[/\bbun run\b/g, "npm run"]];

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
// The `/stageshow` preview draws with files from Compose's repository that aren't in its npm package.
for (const file of ["stage.astro", "stage.tsx"]) rmSync(path.join(OUT, "dev", file));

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
  const names = file.startsWith("template") ? [...NAMES, ...STARTER] : NAMES;
  writeFileSync(
    target,
    names.reduce((text, [from, to]) => text.replaceAll(from, to), read(target)),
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

const symbols = path.join(HERE, "../../compose/packages/symbols");
const icons = new Set<string>();
for (const file of globSync("src/components/*.{astro,tsx}", { cwd: OUT })) {
  for (const [, name = ""] of read(path.join(OUT, file)).matchAll(/vendor\/icons\/([\w-]+)\.js/g)) {
    icons.add(`${name}.js`).add(`${name}.d.ts`);
  }
}
for (const file of icons) {
  cpSync(path.join(symbols, "dist", file), path.join(OUT, "vendor/icons", file));
  // The files an icon shares with the others. A Set also visits what is added on the way.
  const end = file.endsWith(".d.ts") ? ".d.ts" : ".js";
  for (const [, name = ""] of read(path.join(symbols, "dist", file)).matchAll(
    /"\.\/([\w-]+)\.js"/g,
  )) {
    icons.add(name + end);
  }
}
cpSync(path.join(symbols, "LICENSE.md"), path.join(OUT, "vendor/icons/LICENSE.md"));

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
    ...COMPOSE,
    "@mthd/sapling": `^${manifest.version}`,
  },
  devDependencies: outside(template.devDependencies),
});
const settings = "../../compose/packages/tsconfig";
const options = ["base.json", "web.json"].map(
  (file) =>
    (JSON.parse(read(path.join(HERE, settings, file))) as { compilerOptions: object })
      .compilerOptions,
);
const site = JSON.parse(read(path.join(HERE, "template/tsconfig.json"))) as {
  compilerOptions: object;
  include: string[];
};
writeJson(path.join(OUT, "template/tsconfig.json"), {
  compilerOptions: Object.assign({}, ...options, site.compilerOptions) as object,
  include: site.include,
});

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
  dependencies: { ...editor, ...dependencies, ...COMPOSE },
  peerDependencies: manifest.peerDependencies,
  publishConfig: { access: "public" },
});
