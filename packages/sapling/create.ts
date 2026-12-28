import { cpSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const TEMPLATE = path.join(import.meta.dirname, "template");
const APPS = path.join(import.meta.dirname, "../../apps");
/** Folders that tools leave behind, which a new site should not start with. */
const LEFTOVERS = new Set([".astro", ".claude", "dist", "node_modules"]);

/** Copies the starter to `<apps>/<name>` and names the new package. Returns the folder. */
export function create(name: string, apps = APPS): string {
  if (!/^[a-z][a-z0-9-]*$/.test(name)) {
    throw new Error(
      "Name the site in lowercase letters, digits and hyphens, as in `bun run docs:new handbook`.",
    );
  }
  const folder = path.join(apps, name);
  if (existsSync(folder)) throw new Error(`${folder} already exists. Choose another name.`);

  cpSync(TEMPLATE, folder, {
    recursive: true,
    filter: (file) => !LEFTOVERS.has(path.basename(file)),
  });
  const edit = (file: string, change: (text: string) => string) => {
    const target = path.join(folder, file);
    writeFileSync(target, change(readFileSync(target, "utf8")));
  };
  edit("package.json", (text) => text.replace("@method/template", `@method/${name}`));
  edit("README.md", (text) => `# ${name}\n\n${text}`);
  return folder;
}

if (import.meta.main) {
  try {
    const name = process.argv[2] ?? "";
    create(name);
    console.log(
      `Created apps/${name}. Next:\n\n  bun install\n  bun run symbols\n  bun run --cwd apps/${name} dev\n`,
    );
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
