import sans from "@compose/fonts/fonts/ComposeSans/webfonts/ComposeSans-Variable.woff2?inline";
import serif from "@compose/fonts/fonts/ComposeSerif/webfonts/ComposeSerif-Variable.woff2?inline";
import { createElement, type CSSProperties } from "react";
import site from "@site/docs.config";
import {
  Card,
  CARD_SIZE,
  DESCRIPTION,
  TEXT_WIDTH,
  TITLE,
  type CardText,
  type Setting,
} from "../components/card";
import { evenLines } from "./lines";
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
  { size: 58, most: 3 },
  { size: 50, most: 4 },
];

/** The description's sizes, chosen the same way. The larger one fills the width; long descriptions need the smaller. */
const DESCRIPTIONS = [
  { size: 34, most: 4 },
  { size: 30, most: 4 },
];

/** Sets a text in even lines. Two pixels are kept back, because the words are measured one by one. */
async function set(text: string, size: number, style: CSSProperties) {
  const pieces = [...new Set([...text.split(/\s+/), "a", "b", "a b"])];
  const widths = new Map<string, number>();
  for (const piece of pieces) {
    const node = createElement(
      "div",
      { style: { ...style, fontSize: size, whiteSpace: "nowrap" } },
      piece,
    );
    widths.set(piece, (await measure(node, { fonts })).width);
  }
  return evenLines(text, TEXT_WIDTH - 2, (piece) => widths.get(piece)!);
}

/** The first setting whose lines fit. If none does, the last one, which wraps by itself and is cut. */
async function fit(text: string, settings: Setting[], style: CSSProperties): Promise<Setting> {
  for (const { size, most } of settings) {
    const lines = await set(text, size, style);
    if (lines && lines.length <= most) return { size, most, lines };
  }
  return settings.at(-1)!;
}

/** Curly quotes, which Astro gives the same words on the page. */
const curl = (text: string) => text.replace(/(\w)'/g, "$1’").replace(/"([^"]*)"/g, "“$1”");

/** Draws the image for a shared link, as a PNG. */
export async function drawCard(text: CardText): Promise<Uint8Array<ArrayBuffer>> {
  const title = curl(text.title);
  const description = text.description && curl(text.description);
  const { logo, name } = site;
  const card = createElement(Card, {
    logo,
    name,
    ...text,
    title,
    description,
    titleSetting: await fit(title, TITLES, TITLE),
    descriptionSetting: description ? await fit(description, DESCRIPTIONS, DESCRIPTION) : undefined,
  });
  return new Uint8Array(await render(card, { ...CARD_SIZE, fonts }));
}
