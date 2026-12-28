import sans from "@mthd/compose/fonts/fonts/ComposeSans/webfonts/ComposeSans-Variable.woff2?inline";
import serif from "@mthd/compose/fonts/fonts/ComposeSerif/webfonts/ComposeSerif-Variable.woff2?inline";
import { createElement } from "react";
import site from "@site/docs.config";
import { Card, CARD_SIZE, CardTitle, TEXT_WIDTH, type CardText } from "../components/card";
import { measure, render } from "./takumi";

const bytes = (dataUri: string) => Buffer.from(dataUri.slice(dataUri.indexOf(",") + 1), "base64");
const fonts = [
  { name: "Compose Serif", data: bytes(serif) },
  { name: "Compose Sans", data: bytes(sans) },
];

/**
 * The title's size, with the most lines it may take, then a smaller one for a title that needs more. Titles share the
 * first size, so the images of different pages and sites match. The last one is cut if the title still doesn't fit.
 */
const TITLES = [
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
