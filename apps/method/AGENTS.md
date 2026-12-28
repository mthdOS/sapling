# Docs site

Built with Sapling (`@method/sapling`), an Astro integration in `packages/sapling`. This folder holds only what is particular to this site; the layout, components and editor are in the package.

- `docs.config.ts`: the title, the products, and the order of their pages.
- `content/<product>/<page>.mdx`: one file per page, served at `/<product>/<page>`.
- `demos/<name>.tsx`: a live example, shown with `<Demo name="<name>" />`.

## Pages

- Start with a `#` title, then one paragraph that says what the page is for. There is no frontmatter: both are read from the page.
- List every page in `docs.config.ts`. A page that is missing or unlisted stops the build.
- Link between pages by address, without the extension: `[Install](/compose/install)`. A dead link stops the build.
- Write straight quotes. The site turns them into curly ones.
- `<Demo>` and `<Note>` need no import.

## Style

- Say "you", and start instructions with a verb.
- Use sentence case for titles, and British spelling.
- Keep a paragraph to one idea.

## Check

`bun run build` finds missing pages, dead links and missing demos.
