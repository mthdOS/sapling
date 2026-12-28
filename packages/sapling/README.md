# Sapling

The framework behind every Method docs site, as one Astro integration (`@method/sapling`), and the starter for a new site.

```bash
bun run docs:new handbook
```

Run that from the repository root to copy `template/` to `apps/handbook`. Sapling's own docs, `apps/docs`, have the same layout.

A site holds only what differs from the others: `docs.config.ts`, `content/` and `demos/`. The framework reads them through the alias `@site`, and adds the routes, styles and editor.

A site about one product is served from the root, with its first page at `/`. With several, `/` lists them and each has its own folder in the address. `src/lib/read.ts` decides every address.

## Files

| Path              | Holds                                                                   |
| ----------------- | ----------------------------------------------------------------------- |
| `src/index.ts`    | The integration a site adds in `astro.config.ts`                        |
| `src/components/` | The parts of a site                                                     |
| `src/lib/`        | Reading the content: `read.ts` is plain TypeScript, `pages.ts` loads it |
| `src/pages/`      | Routes, including a `.md` copy of every page                            |
| `src/styles/`     | `globals.css` for the layout, `prose.css` for rendered Markdown         |
| `dev/`            | Development only: the editor, notes and Stageshow                       |
| `template/`       | The starter, a complete site                                            |
| `create.ts`       | Copies the starter                                                      |

### Names

- Folders are flat, and a file has one lowercase word where one will do. The folder says what kind of thing it is, so `components/menu.tsx` has no prefix or suffix.
- `.astro` files render to HTML. `.tsx` files are React: they run in the browser only where they carry a `client:` directive, and otherwise render to HTML too.
- A component's file and its export share a name: `method.tsx` exports `Method`.

## Logos

A site about one product shows that product's `logo` and name in the header. Any other shows the Method logo, alone unless `logoText` is set in `docs.config.ts`.

`src/components/method.tsx` holds the logo twice: `MethodShaded` for the header, which matches the shading of the product logos, and the solid `Method` for sizes where those lines would blur. Both take the colour of the text around them, so they follow the site's theme. `favicon.tsx` draws `/favicon.svg`, which follows the system's theme because browser tabs do: the product's `logo` on a site about one product, and otherwise the solid Method logo on a square. `icons.ts` lists the other icon files a site can add in `public/`.

`src/components/sapling.tsx` is Sapling's own logo, for places that are about the framework. It has two drawings and picks one by `size`: detailed from 48px, and simpler below that. Its three circles are growth rings that meet at the root, so keep them touching at the bottom.

A site gives a product a logo with `logo` in `docs.config.ts`. It is a component that takes a `size` in pixels, drawn in the site or, as in `apps/docs`, imported:

```ts
import { Sapling } from "@method/sapling/logo";
```

With several products, it appears beside the name on the home page instead of in the header.

## Icons

Interface icons, such as search and copy, come from `@compose/symbols`. Marks for tools, languages and frameworks, such as Markdown or GitHub, come from [svgl](https://svgl.app) where it has them. Make each one a component like `method.tsx`, drawn in `currentColor` where the mark is a single colour.

## Editing in the browser

[Esqia](https://github.com/jakubkrehel/esqia) edits the MDX files in place. It officially supports Next.js only, so `dev/esqia.ts` adapts it to Astro:

- It starts Esqia's save server and gives its address to the browser through Vite's `define`. The names it defines, `NEXT_PUBLIC_ESQIA_URL` and `NEXT_PUBLIC_ESQIA_TOKEN`, are internal to Esqia. Check that saving still works after upgrading it.
- It adds `esqia/remark` as the last remark plugin. That is why the Markdown processor is `unified()`: Astro's default ignores remark plugins.
- It replaces Astro's full reload after a content change with `dev/refresh.ts`, which swaps only the blocks that changed. A reload would close the editor after every save.

Esqia wraps blocks in extra elements during development, so `prose.css` must not depend on blocks being siblings. It also saves straight quotes, which Astro turns into curly ones, so write straight quotes in content.

[Agentation](https://agentation.dev) sends notes to a local server at `localhost:4747` when one is running, and otherwise keeps them in the browser.

`content/` is left out of formatting, because the editor writes these files in its own style.

## Checks

`bun run test` covers reading the content and creating a site. Building a site stops at a page that is missing or unlisted, a link that goes nowhere, or a demo that doesn't exist. TypeScript does not check `.astro` files; a build catches what breaks in them.
