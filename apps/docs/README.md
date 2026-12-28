# docs

The docs for Sapling, built with Sapling and served at `sapling.method.computer`.

| Command           | Does                                                    |
| ----------------- | ------------------------------------------------------- |
| `bun run dev`     | Serve the site. Press ⌘⌥E on a page to edit it          |
| `bun run build`   | Build to `dist/`, and find dead links and missing pages |
| `bun run preview` | Serve the build                                         |
| `bun run deploy`  | Build, and publish to `sapling.method.computer`         |

A push to `main` publishes the site once its checks pass, with the job `publish` in `.circleci/config.yml`. So does a
release tag, because the footer shows the latest version. That needs a Cloudflare API token as `CLOUDFLARE_API_TOKEN` in
the CircleCI context `docs`. To publish by hand, sign in once with
`bunx wrangler login`. Both need the Cloudflare account that holds `method.computer`.

Add `--open /stageshow` to `bun run dev` to see the site in a browser window and on a phone.

```
├── docs.config.ts    The sections, and the order of their pages
├── content/          <page>.mdx, served at /<page>
├── demos/            Live examples, shown with <Demo name="button" />
├── public/           Icons for phones and older browsers, and response headers
├── astro.config.ts   Adds Sapling
└── wrangler.jsonc    The Cloudflare setup
```
