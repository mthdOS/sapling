/** How much a line that ends with the first word of a new sentence counts against a setting. */
const STRANDED = 0.16;

const endsSentence = (word: string | undefined) => /[.!?]$/.test(word ?? "");

interface Setting {
  lines: string[];
  cost: number;
}

/**
 * Splits a text into the fewest lines that fit in `room`, with each line as close as it can be in length to the next.
 * `text-wrap: balance` starts from the same number of lines, but Takumi's version leaves short lines between long ones.
 *
 * `width` measures one piece of text, in pixels. Returns nothing if a word is wider than the room.
 */
export function evenLines(
  text: string,
  room: number,
  width: (text: string) => number,
): string[] | undefined {
  const words = text.split(/\s+/).filter(Boolean);
  const widths = words.map(width);
  if (widths.some((wide) => wide > room)) return undefined;
  const space = width("a b") - width("a") - width("b");
  const known = new Map<string, Setting>();

  const widthOf = (start: number, end: number) =>
    widths.slice(start, end).reduce((sum, wide) => sum + wide, space * (end - start - 1));

  /** The best setting of the words from `start`, under a line that is `above` wide. */
  function settle(start: number, above?: { start: number; wide: number }): Setting {
    if (start === words.length) return { lines: [], cost: 0 };
    const key = `${above?.start}-${start}`;
    const seen = known.get(key);
    if (seen) return seen;
    let best: Setting | undefined;
    for (let end = start + 1; end <= words.length; end++) {
      const wide = widthOf(start, end);
      if (wide > room) break;
      const stranded = end < words.length && end - start > 1 && endsSentence(words[end - 2]);
      const rest = settle(end, { start, wide });
      const lines = [words.slice(start, end).join(" "), ...rest.lines];
      const step = above ? ((above.wide - wide) / room) ** 2 : 0;
      const cost = rest.cost + step + (stranded ? STRANDED : 0);
      const fewer = !best || lines.length < best.lines.length;
      if (fewer || (lines.length === best!.lines.length && cost < best!.cost)) {
        best = { lines, cost };
      }
    }
    known.set(key, best!);
    return best!;
  }

  return settle(0).lines;
}
