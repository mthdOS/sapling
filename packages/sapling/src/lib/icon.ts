import { createElement } from "react";
import site from "@site/docs.config";
import { TabIcon, type Theme } from "../components/favicon";
import { measure, render } from "./takumi";

/** In pixels. Twice the size a tab shows it at, for sharp screens. */
const SIZE = 32;

/** Draws the icon for one theme, as a PNG with a clear background. */
export async function drawIcon(theme: Theme): Promise<Uint8Array<ArrayBuffer>> {
  const { logo } = site;
  let logoSize = SIZE;
  if (logo) {
    // A logo that is not square may be larger than the size it was asked for.
    const { height, width } = await measure(createElement(logo, { size: SIZE }));
    logoSize = (SIZE * SIZE) / Math.max(height, width);
  }
  const icon = createElement(TabIcon, { logo, logoSize, size: SIZE, theme });
  return new Uint8Array(await render(icon, { height: SIZE, width: SIZE }));
}
