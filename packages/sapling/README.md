# Sapling

The framework behind every Method docs site, as one Astro integration (`@method/sapling`), and the starter for a new site.

```bash
bun run docs:new handbook
```

Run that from the repository root to copy `template/` to `apps/handbook`. Sapling's own docs, `apps/docs`, have the same layout.

A site holds only what differs from the others: `docs.config.ts`, `content/` and `demos/`. The framework reads them through the alias `@site`, and adds the routes, styles and editor.

A site documents one product and has its own address, such as `sapling.method.computer`. `content/edit.mdx` is served at `/edit`, and `content/index.mdx` at `/`.

## Files

| Path              | Holds                                                                    |
| ----------------- | ------------------------------------------------------------------------ |
| `src/index.ts`    | The integration a site adds in `astro.config.ts`                         |
| `src/components/` | The parts of a site                                                      |
| `src/lib/`        | Reading the content: `read.ts` is plain TypeScript, `pages.ts` loads it  |
| `src/pages/`      | Routes: every page, its Markdown at `/<page>/markdown`, and a `.md` file |
| `src/styles/`     | `globals.css` for the layout, `prose.css` for rendered Markdown          |
| `dev/`            | Development only: the editor, notes and Stageshow                        |
| `template/`       | The starter, a complete site                                             |
| `create.ts`       | Copies the starter                                                       |
| `cli.ts`          | The `sapling` command of the npm package                                 |
| `pack.ts`         | Writes the npm package, with `npm.md` as its README                      |

### Names

- Folders are flat, and a file has one lowercase word where one will do. The folder says what kind of thing it is, so `components/menu.tsx` has no prefix or suffix.
- `.astro` files render to HTML. `.tsx` files are React: they run in the browser only where they carry a `client:` directive, and otherwise render to HTML too.
- A component's file and its export share a name: `method.tsx` exports `Method`.

## Logos

The header shows the site's `logo` and `name` from `docs.config.ts`. A site with no `logo` shows the Method logo, alone unless `logoText` is set.

`src/components/method.tsx` holds the logo twice: `MethodShaded` for the header, which matches the shading of the product logos, and the solid `Method` for sizes where those lines would blur. Both take the colour of the text around them, so they follow the site's theme. `favicon.tsx` draws `/favicon.svg`, which follows the system's theme because browser tabs do: the site's `logo`, or the solid Method logo on a square. `icons.ts` lists the other icon files a site can add in `public/`.

Safari ignores the theme inside an SVG icon, so `lib/icon.ts` also draws `/favicon-light.png` and `/favicon-dark.png`, and a script in `src/components/icons.astro` picks one. Neither is drawn for a site with its own `favicon.svg`, or Safari would show the logo in its place.

`src/components/sapling.tsx` is Sapling's own logo, for places that are about the framework. It has two drawings and picks one by `size`: detailed from 48px, and simpler below that. Its three circles are growth rings that meet at the root, so keep them touching at the bottom.

`logo` is a component that takes a `size` in pixels, drawn in the site or, as in `apps/docs`, imported:

```ts
import { Sapling } from "@method/sapling/logo";
```

## Repository link

A site that sets `github` gets a footer with links to its repository and its latest release. Other sites have no footer. `src/lib/github.ts` asks GitHub for the star count and the release's tag once per build. What it can't get is left out with a warning, so GitHub being down never stops a build. A repository without releases shows no version, and that gives no warning.

A site that sets `tangled` gets the same footer from Tangled. `src/lib/tangled.ts` reads the stars and the tags once per build. Tangled has no list of releases, so the version is the highest tag such as `v1.2.0`, and previews such as `v2.0.0-beta.1` don't count. What it can't get is also left out with a warning. `github` comes first if a site sets both.

## Link previews

`/cards/<page>.png` is the image an app shows when someone shares a link to the page. `src/components/card.tsx` is the design, half paper and half ink so that one image suits light and dark chats. `src/lib/lines.ts` breaks the title and description into lines of similar length. `src/lib/card.ts` picks their sizes and draws the image with [Takumi](https://takumi.kane.tw/docs), and `src/components/share.astro` adds the tags.

Takumi doesn't run a browser, so check that it supports a style before using it. It never uses the computer's own fonts either. A letter that isn't in Compose's typefaces or in Takumi's built-in font, which covers Western European languages, is drawn as an empty box and the build prints a warning.

## Files for agents

`/llms.txt` lists every page with its first paragraph, in the format of [llmstxt.org](https://llmstxt.org), and `/llms-full.txt` has every page in one file. `src/lib/agents.ts` writes both from the pages, so a site has nothing to add. Their links are full addresses once `astro.config.ts` sets `site`.

## Icons

Interface icons, such as search and copy, come from `@compose/symbols/unicode`, which draws them as characters of a font. Marks for tools, languages and frameworks, such as Markdown or GitHub, come from [svgl](https://svgl.app) where it has them. Make each one a component like `method.tsx`, drawn in `currentColor` where the mark is a single colour.

## Blocks

A page can use `<Demo>`, `<Note>` and `<Kbd>` without importing them. To add another, put an `.astro` file in `src/components/` and name it in the `components` list in `src/components/page.astro`. To offer it in the editor's `/` menu, add it to `snippets` in `dev/esqia.ts`.

## Editing in the browser

[Esqia](https://github.com/jakubkrehel/esqia) edits the MDX files in place. It officially supports Next.js only, so `dev/esqia.ts` adapts it to Astro:

- It starts Esqia's save server and gives its address to the browser through Vite's `define`. The names it defines, `NEXT_PUBLIC_ESQIA_URL` and `NEXT_PUBLIC_ESQIA_TOKEN`, are internal to Esqia. Check that saving still works after upgrading it.
- It adds `esqia/remark` as the last remark plugin. That is why the Markdown processor is `unified()`: Astro's default ignores remark plugins.
- It replaces Astro's full reload after a content change with `dev/refresh.ts`, which swaps only the blocks that changed. A reload would close the editor after every save.

Esqia wraps blocks in extra elements during development, so `prose.css` must not depend on blocks being siblings. It also saves straight quotes, which Astro turns into curly ones, so write straight quotes in content.

[Agentation](https://agentation.dev) sends notes to a local server at `localhost:4747` when one is running, and otherwise keeps them in the browser.

`content/` is left out of formatting, because the editor writes these files in its own style.

## Checks

`bun run test` covers reading the content, highlighting code, the files for agents and creating a site. Building a site stops at a page that is missing or unlisted, a link that goes nowhere, or a demo that doesn't exist. TypeScript does not check `.astro` files; a build catches what breaks in them.
