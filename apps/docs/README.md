# docs

The docs for Sapling, built with Sapling and served at `sapling.method.computer`.

| Command           | Does                                                    |
| ----------------- | ------------------------------------------------------- |
| `bun run dev`     | Serve the site. Press ⌘⌥E on a page to edit it          |
| `bun run build`   | Build to `dist/`, and find dead links and missing pages |
| `bun run preview` | Serve the build                                         |

Add `--open /stageshow` to `bun run dev` to see the site in a browser window and on a phone.

```
├── docs.config.ts    The sections, and the order of their pages
├── content/sapling/  <page>.mdx, served at /<page>
├── demos/            Live examples, shown with <Demo name="button" />
├── public/           Icons for phones and older browsers
└── astro.config.ts   Adds Sapling
```
