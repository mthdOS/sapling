import { render } from "pele";

/** Closer together than Pele's own spacing, so that a diagram fits the screen with the text around it. */
const SPACING = { flowchart: { nodeSpacing: 24, rankSpacing: 36 } };

/**
 * Draws a Mermaid diagram as SVG, while the site is built. Its colours and fonts are the `--pele-*` properties in
 * `styles/prose.css`. Throws when Pele can't read the diagram, so a broken one stops the build.
 *
 * `id` has to be unique on the page, because the SVG refers to its own title and description by id.
 */
export function drawDiagram(source: string, id: string): string {
  // Pele sizes each box with its own table of letter widths, which is within 2px of Compose Sans for a label at 14px.
  // The 1px of padding is for the outlines, so the diagram lines up with the text.
  return render(source, { config: SPACING, fontSize: 14, idPrefix: `${id}-`, padding: 1 }).svg;
}
