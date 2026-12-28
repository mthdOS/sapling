# Docs site

Built with Sapling (`@method/sapling`), an Astro integration. This folder holds only what is particular to this site; the layout, components and editor are in the package.

- `docs.config.ts`: the name, the sections, and the order of the pages.
- `content/<page>.mdx`: one file per page, served at `/<page>`. `index` is the first page, at `/`.
- `demos/<name>.tsx`: a live example, shown with `<Demo name="<name>" />`.

## Pages

- Start with a `#` title, then one paragraph that says what the page is for. There is no frontmatter: both are read from the page.
- List every page in `docs.config.ts`. A page that is missing or unlisted stops the build.
- Link between pages by address, without the extension: `[Quick start](/quickstart)`. A dead link stops the build.
- Write straight quotes. The site turns them into curly ones.
- Write commands for npm in an `npm` fence. Readers can switch them to pnpm, Yarn or Bun.
- `<Demo>`, `<Note>` and `<Kbd>` need no import. Write a shortcut as `<Kbd>⌘K</Kbd>`.

## Style

- Say "you", and start instructions with a verb.
- Use sentence case for titles.
- Keep a paragraph to one idea.

## Check

`bun run build` finds missing pages, dead links and missing demos.
