import { Method, METHOD_SIZE } from "./method";

/** The side of the square. The mark is 640 wide, which leaves 12% of its width free on each side. */
const SIZE = 794;

/** It follows the system's theme rather than the site's, because the browser's tabs do. */
const STYLE = `
  rect { fill: oklch(16% 0 0) }
  svg svg { color: oklch(97% 0 0) }
  @media (prefers-color-scheme: dark) {
    rect { fill: oklch(97% 0 0) }
    svg svg { color: oklch(16% 0 0) }
  }
`;

/** The Method logo on a square, served at `/favicon.svg`. */
export function Favicon() {
  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} xmlns="http://www.w3.org/2000/svg">
      <style>{STYLE}</style>
      <rect height={SIZE} width={SIZE} />
      <Method
        {...METHOD_SIZE}
        x={(SIZE - METHOD_SIZE.width) / 2}
        y={(SIZE - METHOD_SIZE.height) / 2}
      />
    </svg>
  );
}
