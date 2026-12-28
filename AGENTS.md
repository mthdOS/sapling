# Sapling

Docs framework and the Method docs site, on Bun workspaces. See `README.md` for packages and commands.

- Run `git submodule update --init` before `bun install`. The packages under `compose/` are part of the workspace.
- Verify changes with `bun run ci`.
- Run commands from the root. Format and lint settings live only in the root `vite.config.ts`.
- Do not edit `compose/`. It is a submodule with its own repository.
- Read a package's own `AGENTS.md` or `README.md` before editing inside it.
