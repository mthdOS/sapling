/** A part of the content that starts with a heading, and how far to scroll for it to reach the top of the screen. */
export interface Stop {
  /** The heading's id. The start and the end of the content have none. */
  id?: string;
  top: number;
}

/** The start, each section and the end of the content on screen. */
export function measure(): Stop[] {
  const root = document.documentElement;
  const inset = Number.parseFloat(getComputedStyle(root).scrollPaddingBlockStart) || 0;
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
