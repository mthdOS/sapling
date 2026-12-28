import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";

const TEMPLATE = path.join(import.meta.dirname, "template");
const APPS = path.join(import.meta.dirname, "../../apps");
/** Folders that tools leave behind, which a new site should not start with. */
export const LEFTOVERS = new Set([".astro", ".claude", "dist", "node_modules"]);

/** Copies a folder without the leftovers. `cpSync` can't read a package that `yarn dlx` runs from inside its zip archive. */
function copy(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    if (LEFTOVERS.has(entry.name)) continue;
    const [source, target] = [path.join(from, entry.name), path.join(to, entry.name)];
    if (entry.isDirectory()) copy(source, target);
    else copyFileSync(source, target);
  }
}

/** Copies the starter to `<apps>/<name>` and names the new package. Returns the folder. */
export function create(name: string, apps = APPS): string {
  if (!/^[a-z][a-z0-9-]*$/.test(name)) {
    throw new Error("Name the site in lowercase letters, digits and hyphens, such as `handbook`.");
  }
  const folder = path.join(apps, name);
  if (existsSync(folder)) throw new Error(`${folder} already exists. Choose another name.`);

  copy(TEMPLATE, folder);
  const edit = (file: string, change: (text: string) => string) => {
    const target = path.join(folder, file);
    writeFileSync(target, change(readFileSync(target, "utf8")));
  };
  edit("package.json", (text) => text.replace('template"', `${name}"`));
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
