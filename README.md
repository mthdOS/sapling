<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/starter-dark.png">
  <img src="assets/starter-light.png" width="1600" height="900" alt="Sapling, the docs framework by Method Computer. Beside it, a new site with navigation, search and an introduction page to type over.">
</picture>

This is a new site before you change anything. `bun run docs:new <name>` makes one.

| Path               | Package           | Contents                                          |
| ------------------ | ----------------- | ------------------------------------------------- |
| `packages/sapling` | `@method/sapling` | The framework, and the starter for a new site     |
| `apps/docs`        | `@method/docs`    | Sapling's own docs, for `sapling.method.computer` |
| `compose`          | `@compose/*`      | The Compose design system, as a Git submodule     |

To start a site outside this repository, use the npm package: `npx @mthd/sapling <name>`. See [RELEASING.md](RELEASING.md) for how it is published.

## Setup

Needs Node 24 and the Bun version in `.bun-version`.

```bash
git submodule update --init
bun install
bun run docs
```

`bun run docs` opens Sapling's docs in Stageshow, with inline editing.

`bun install` also turns on a Git hook that refuses to force-push or delete `main`. It only guards against accidents: `git push --no-verify` skips it.

## Commands

| Command                          | Does                                        |
| -------------------------------- | ------------------------------------------- |
| `bun run docs`                   | Serve Sapling's docs                        |
| `bun run docs:new <name>`        | Start another docs site in `apps/<name>`    |
| `bun run build`                  | Build every site                            |
| `bun run --cwd apps/docs deploy` | Build Sapling's docs and publish them       |
| `bun run check` / `bun run fix`  | Format and lint                             |
| `bun run check:types`            | TypeScript 7 across the framework and sites |
| `bun run test`                   | The framework's tests                       |
| `bun run ci`                     | Every check, in order                       |
| `bun run pack`                   | Write the npm package to `dist/sapling`     |

## Compose

Sapling takes its components, icons and typefaces from the commit of Compose that the submodule points to. To move to the latest:

```bash
git submodule update --remote compose
bun install
bun run ci
```

Change Compose in its own repository, not in `compose/`.
