#!/usr/bin/env node
import { writeFileSync } from "node:fs";
import path from "node:path";
import { create } from "./create";

/** The `sapling` command of the npm package: starts a site in a new folder where it is run. */
try {
  const name = process.argv[2] ?? "";
  const folder = create(name, process.cwd());
  // Written here because npm leaves files with this name out of a package.
  writeFileSync(path.join(folder, ".gitignore"), "node_modules/\n.astro/\ndist/\n");
  // Yarn's default, Plug'n'Play, has no `node_modules`, and Astro's React integration doesn't build without it.
  writeFileSync(path.join(folder, ".yarnrc.yml"), "nodeLinker: node-modules\n");
  console.log(`Created ${name}. Next:\n\n  cd ${name}\n  npm install\n  npm run dev\n`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
