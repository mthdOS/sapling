# Sapling

The docs framework by Method Computer.

| Path               | Package           | Contents                                      |
| ------------------ | ----------------- | --------------------------------------------- |
| `packages/sapling` | `@method/sapling` | The framework, and the starter for a new site |
| `apps/method`      | `@method/site`    | Docs site for every Method product            |
| `compose`          | `@compose/*`      | The Compose design system, as a Git submodule |

## Setup

Needs Node 24 and the Bun version in `.bun-version`.

```bash
git submodule update --init
bun install
bun run docs
```

`bun run docs` opens the Method site in Stageshow, with inline editing.

`bun install` also turns on a Git hook that refuses to force-push or delete `main`. It only guards against accidents: `git push --no-verify` skips it.

## Commands

| Command                         | Does                                        |
| ------------------------------- | ------------------------------------------- |
| `bun run docs`                  | Serve the Method site                       |
| `bun run docs:new <name>`       | Start another docs site in `apps/<name>`    |
| `bun run build`                 | Build every site                            |
| `bun run check` / `bun run fix` | Format and lint                             |
| `bun run check:types`           | TypeScript 7 across the framework and sites |
| `bun run test`                  | The framework's tests                       |
| `bun run ci`                    | Every check, in order                       |

## Compose

Sapling takes its components, icons and typefaces from the commit of Compose that the submodule points to. To move to the latest:

```bash
git submodule update --remote compose
bun install
bun run ci
```

Change Compose in its own repository, not in `compose/`.
