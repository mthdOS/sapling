import { describe, expect, it } from "vite-plus/test";
import { MANAGERS, translate } from "../src/lib/managers";

const inEach = (code: string): string[] => MANAGERS.map((manager) => translate(code, manager));

describe("a command for another package manager", () => {
  it("adds a package", () => {
    expect(inEach("npm install @mthd/parade zod@latest")).toEqual([
      "npm install @mthd/parade zod@latest",
      "pnpm add @mthd/parade zod@latest",
      "yarn add @mthd/parade zod@latest",
      "bun add @mthd/parade zod@latest",
    ]);
  });

  it("installs what the project lists", () => {
    expect(inEach("npm install")).toEqual([
      "npm install",
      "pnpm install",
      "yarn install",
      "bun install",
    ]);
  });

  it("runs a script", () => {
    expect(inEach("npm run deploy")).toEqual([
      "npm run deploy",
      "pnpm run deploy",
      "yarn run deploy",
      "bun run deploy",
    ]);
  });

  it("runs a package, and leaves the package its options", () => {
    expect(inEach("npx @mthd/sapling handbook --empty")).toEqual([
      "npx @mthd/sapling handbook --empty",
      "pnpm dlx @mthd/sapling handbook --empty",
      "yarn dlx @mthd/sapling handbook --empty",
      "bunx @mthd/sapling handbook --empty",
    ]);
  });

  it("keeps comments and lines that don't use npm", () => {
    expect(translate("# npm works too\ncd npm-demo\n\nnpm run dev  # opens it", "bun")).toBe(
      "# npm works too\ncd npm-demo\n\nbun run dev  # opens it",
    );
    expect(translate("npm install # once", "pnpm")).toBe("pnpm install # once");
  });

  it("stops the build for a line it can't translate", () => {
    for (const line of [
      "npm install --save-dev zod",
      "npm install zod -g",
      "npm install && npm run dev",
      "npm run test -- --watch",
      "npm run",
      "npx --yes zod",
      "npx",
      "npm ci",
      "cd site && npm run dev",
    ]) {
      for (const manager of MANAGERS) {
        expect(() => translate(`cd site\n${line}`, manager), line).toThrow(`\`${line}\``);
      }
    }
  });
});
