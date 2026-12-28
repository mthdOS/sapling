import { createRequire } from "node:module";
import sans from "@compose/fonts/fonts/ComposeSans/webfonts/ComposeSans-Variable.woff2?inline";
import serif from "@compose/fonts/fonts/ComposeSerif/webfonts/ComposeSerif-Variable.woff2?inline";
import { createElement } from "react";
import site from "@site/docs.config";
import { Card, CARD_SIZE, CardTitle, TEXT_WIDTH, type CardText } from "../components/card";

/**
 * Takumi draws with a native file, which can't be bundled into a site's build. It is loaded from where the framework
 * is installed instead, which `index.ts` sets.
 */
const { measure, render } = createRequire(import.meta.env.SAPLING_URL)(
  "takumi-js",
) as typeof import("takumi-js");

const bytes = (dataUri: string) => Buffer.from(dataUri.slice(dataUri.indexOf(",") + 1), "base64");
const fonts = [
  { name: "Compose Serif", data: bytes(serif) },
  { name: "Compose Sans", data: bytes(sans) },
];

/** Title sizes to try, largest first, with the most lines each may take. The last one is cut if it still doesn't fit. */
const TITLES = [
  { titleSize: 92, titleLines: 2 },
  { titleSize: 76, titleLines: 2 },
  { titleSize: 66, titleLines: 2 },
  { titleSize: 58, titleLines: 3 },
  { titleSize: 50, titleLines: 4 },
];

async function fit(title: string): Promise<(typeof TITLES)[number]> {
  for (const size of TITLES) {
    const whole = createElement(CardTitle, { title, ...size, titleLines: 99 });
    const { height } = await measure(whole, { fonts, width: TEXT_WIDTH });
    if (height <= size.titleSize * 1.08 * size.titleLines + 1) return size;
  }
  return TITLES.at(-1)!;
}

/** Curly quotes, which Astro gives the same words on the page. */
const curl = (text: string) => text.replace(/(\w)'/g, "$1’").replace(/"([^"]*)"/g, "“$1”");

/** Draws the image for a shared link, as a PNG. */
export async function drawCard(text: CardText): Promise<Uint8Array<ArrayBuffer>> {
  const title = curl(text.title);
  const description = curl(text.description);
  const { logo, name } = site;
  const card = createElement(Card, {
    logo,
    name,
    ...text,
    title,
    description,
    ...(await fit(title)),
  });
  return new Uint8Array(await render(card, { ...CARD_SIZE, fonts }));
}
