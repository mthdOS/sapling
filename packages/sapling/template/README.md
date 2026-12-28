A docs site built with [Sapling](https://sapling.method.computer).

| Command           | Does                                                    |
| ----------------- | ------------------------------------------------------- |
| `bun run dev`     | Serve the site. Press ⌘⌥E on a page to edit it          |
| `bun run build`   | Build to `dist/`, and find dead links and missing pages |
| `bun run preview` | Serve the build                                         |

While the site runs, open `/stageshow` to see it in a browser window and on a phone.

```
├── docs.config.ts    The name, the sections, and the order of the pages
├── content/          <page>.mdx, served at /<page>
├── demos/            Live examples, shown with <Demo name="button" />
└── astro.config.ts   Adds the docs integration
```
