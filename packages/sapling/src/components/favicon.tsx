import type { Product } from "../lib/site";
import { Method, METHOD_SIZE } from "./method";

/** The side of the square. The mark is 640 wide, which leaves 12% of its width free on each side. */
const SIZE = 794;

/** Fills the icon, and centres a logo that is not square. */
const PRODUCT_STYLE = `
  svg svg { color: oklch(16% 0 0); width: 100%; height: 100% }
  @media (prefers-color-scheme: dark) {
    svg svg { color: oklch(97% 0 0) }
  }
`;

const METHOD_STYLE = `
  rect { fill: oklch(16% 0 0) }
  svg svg { color: oklch(97% 0 0) }
  @media (prefers-color-scheme: dark) {
    rect { fill: oklch(97% 0 0) }
    svg svg { color: oklch(16% 0 0) }
  }
`;

/**
 * The icon served at `/favicon.svg`: the product's `logo`, or the Method logo on a square. It follows the system's
 * theme rather than the site's, because the browser's tabs do.
 */
export function Favicon({ logo: Logo }: Pick<Product, "logo">) {
  if (Logo) {
    return (
      <svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
        <style>{PRODUCT_STYLE}</style>
        <Logo size={16} />
      </svg>
    );
  }
  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} xmlns="http://www.w3.org/2000/svg">
      <style>{METHOD_STYLE}</style>
      <rect height={SIZE} width={SIZE} />
      <Method
        {...METHOD_SIZE}
        x={(SIZE - METHOD_SIZE.width) / 2}
        y={(SIZE - METHOD_SIZE.height) / 2}
      />
    </svg>
  );
}
