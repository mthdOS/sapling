/** The package managers an `npm` fence has commands for, in the order a reader sees them. */
export const MANAGERS = ["npm", "pnpm", "yarn", "bun"] as const;
export type Manager = (typeof MANAGERS)[number];

/** A package or script. It can't start with `-`, because each package manager has options of its own. */
const NAMES = String.raw`( [^\s;&|#-][^\s;&|]*)+`;
const END = String.raw`(\s+#.*)?$`;

/** What npm's commands are called elsewhere. A pattern matches the command and looks ahead at the rest of its line. */
const COMMANDS: ({ npm: RegExp } & Record<Exclude<Manager, "npm">, string>)[] = [
  {
    npm: new RegExp(`^npm install(?=${END})`),
    pnpm: "pnpm install",
    yarn: "yarn install",
    bun: "bun install",
  },
  {
    npm: new RegExp(`^npm install(?=${NAMES}${END})`),
    pnpm: "pnpm add",
    yarn: "yarn add",
    bun: "bun add",
  },
  // Always with `run`, because `pnpm deploy` and `bun test` are commands of their own.
  {
    npm: new RegExp(`^npm run(?=${NAMES}${END})`),
    pnpm: "pnpm run",
    yarn: "yarn run",
    bun: "bun run",
  },
  // Options after the package's name are the package's.
  { npm: /^npx(?= [^\s;&|#-][^;&|]*$)/, pnpm: "pnpm dlx", yarn: "yarn dlx", bun: "bunx" },
];

const USES_NPM = /(^|[\s;&|(])np[mx](\s|$)/;

/** Writes npm's commands for another package manager. A line that doesn't use npm stays as it is. */
export function translate(code: string, manager: Manager): string {
  return code
    .split("\n")
    .map((line) => {
      if (line.startsWith("#") || !USES_NPM.test(line)) return line;
      const command = COMMANDS.find(({ npm }) => npm.test(line));
      if (!command) {
        // A guess could give readers a command that fails, or one that does something else.
        throw new Error(
          `An \`npm\` code block can't hold \`${line}\`. Each line can have one \`npm install\`, \`npm run\` or \`npx\`, without npm's options. For anything else, use a \`bash\` block.`,
        );
      }
      return manager === "npm" ? line : line.replace(command.npm, command[manager]);
    })
    .join("\n");
}
