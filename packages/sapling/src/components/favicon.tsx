import type { Site } from "../lib/site";
import { Method, METHOD_SIZE } from "./method";

/** The side of the square. The mark is 640 wide, which leaves 12% of its width free on each side. */
const SIZE = 794;

const INK = "oklch(16% 0 0)";
const PAPER = "oklch(97% 0 0)";

/** Fills the icon, and centres a logo that is not square. */
const LOGO_STYLE = `
  svg svg { color: ${INK}; width: 100%; height: 100% }
  @media (prefers-color-scheme: dark) {
    svg svg { color: ${PAPER} }
  }
`;

const METHOD_STYLE = `
  rect { fill: ${INK} }
  svg svg { color: ${PAPER} }
  @media (prefers-color-scheme: dark) {
    rect { fill: ${PAPER} }
    svg svg { color: ${INK} }
  }
`;

/**
 * The icon served at `/favicon.svg`: the site's `logo`, or the Method logo on a square. It follows the system's
 * theme rather than the site's, because the browser's tabs do.
 */
export function Favicon({ logo: Logo }: Pick<Site, "logo">) {
  if (Logo) {
    return (
      <svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
        <style>{LOGO_STYLE}</style>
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

export type Theme = "light" | "dark";

interface TabIconProps extends Pick<Site, "logo"> {
  /** Both in pixels. */
  size: number;
  logoSize: number;
  theme: Theme;
}

/** `Favicon` in one theme's colours, for `lib/icon.ts` to draw as a PNG. */
export function TabIcon({ logo: Logo, logoSize, size, theme }: TabIconProps) {
  const [mark, square] = theme === "light" ? [INK, PAPER] : [PAPER, INK];
  const box = {
    alignItems: "center",
    display: "flex",
    height: size,
    justifyContent: "center",
    width: size,
  };
  if (Logo) {
    return (
      <div style={{ ...box, color: mark }}>
        <Logo size={logoSize} />
      </div>
    );
  }
  const scale = size / SIZE;
  return (
    <div style={{ ...box, background: mark, color: square }}>
      <Method height={METHOD_SIZE.height * scale} width={METHOD_SIZE.width * scale} />
    </div>
  );
}
