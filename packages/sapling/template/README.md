A docs site built with Sapling, the framework in `packages/sapling`.

| Command           | Does                                                    |
| ----------------- | ------------------------------------------------------- |
| `bun run dev`     | Serve the site. Press ⌘⌥E on a page to edit it          |
| `bun run build`   | Build to `dist/`, and find dead links and missing pages |
| `bun run preview` | Serve the build                                         |

Add `--open /stageshow` to `bun run dev` to see the site in a browser window and on a phone.

```
├── docs.config.ts    The product, its sections, and the order of its pages
├── content/          <product>/<page>.mdx, served at /<page>
├── demos/            Live examples, shown with <Demo name="button" />
└── astro.config.ts   Adds the docs integration
```
