# Sapling

A docs framework for [Astro](https://astro.build). Write pages in MDX, edit them in the browser while you develop, and build a static site with search, link previews and files for agents.

Documentation: [sapling.method.computer](https://sapling.method.computer)

## Start a site

Needs Node 22.23.4 or later, or Bun.

```bash
npx @mthd/sapling handbook
cd handbook
npm install
npm run dev
```

The new site is only what is particular to it:

| Path              | Holds                                              |
| ----------------- | -------------------------------------------------- |
| `docs.config.ts`  | The name, the sections, and the order of the pages |
| `content/`        | `<page>.mdx`, served at `/<page>`                  |
| `demos/`          | Live examples, shown with `<Demo name="button" />` |
| `astro.config.ts` | Adds Sapling to Astro                              |

Press ⌘⌥E on a page to edit it. Your changes are saved to the MDX file. The editor is not part of a build.

`npm run build` writes the site to `dist/`. It stops at a dead link, or a page that is missing or unlisted.

## License

MIT. The in-browser editor is [Esqia](https://github.com/jakubkrehel/esqia) by Jakub Krehel, also MIT. The icons are [Blode Icons](https://github.com/mblode/icons) by Matthew Blode, also MIT. Both licenses are in the package.
