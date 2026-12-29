/** A part of the content that starts with a heading, and how far to scroll for it to reach the top of the screen. */
export interface Stop {
  /** The heading's id. The start and the end of the content have none. */
  id?: string;
  top: number;
}

/** The room that a link to a section leaves above it, for the bar. */
const insetOf = (root: Element) =>
  Number.parseFloat(getComputedStyle(root).scrollPaddingBlockStart) || 0;

/** Whether the page is where a link to this part leads: with the part at the top, or as near to that as it can scroll. */
export function isAt(part: Element): boolean {
  const root = document.documentElement;
  const top = part.getBoundingClientRect().top + scrollY - insetOf(root);
  const place = Math.min(Math.max(top, 0), root.scrollHeight - root.clientHeight);
  // Browsers round the place they scroll to.
  return Math.abs(place - scrollY) < 2;
}

/** The start, each section and the end of the content on screen. */
export function measure(): Stop[] {
  const root = document.documentElement;
  const inset = insetOf(root);
  const sections = [...document.querySelectorAll<HTMLElement>("main [data-section]")];
  return [
    { top: 0 },
    ...sections.map((section) => ({
      id: section.dataset["section"],
      top: section.getBoundingClientRect().top + scrollY - inset,
    })),
    { top: root.scrollHeight - inset },
  ];
}

/**
 * Turns a scroll position in a page into the one that shows the same part of its Markdown, or the other way round: as
 * far into the same section.
 */
export function carry(top: number, from: Stop[], to: Stop[]): number {
  const next = Math.max(
    from.findIndex((stop) => stop.top > top),
    1,
  );
  const [start, end] = [from[next - 1]!, from[next]!];
  const index = Math.max(
    to.slice(0, -1).findIndex(({ id }) => id === start.id),
    0,
  );
  const share = (top - start.top) / (end.top - start.top);
  return Math.round(to[index]!.top + share * (to[index + 1]!.top - to[index]!.top));
}
