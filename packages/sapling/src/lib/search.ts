import type { Section } from "./pages";

type Page = Section["pages"][number];

/** 2 with every word in the title, 1 with every word somewhere in the title, description or headings, and 0 otherwise. */
function rank({ title, description, headings }: Page, words: string[]): number {
  const has = (text: string) => words.every((word) => text.toLowerCase().includes(word));
  if (has(title)) return 2;
  return has([title, description, ...headings.map(({ text }) => text)].join(" ")) ? 1 : 0;
}

/**
 * The pages that match, under their sections. A match in the title comes first, and so does a section that has one.
 * The rest keeps the order of the navigation.
 */
export function search(sections: Section[], query: string): Section[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return sections;
  return sections
    .map((section) => {
      const matches = section.pages
        .map((page) => ({ page, score: rank(page, words) }))
        .filter(({ score }) => score > 0)
        .toSorted((a, b) => b.score - a.score);
      return {
        score: matches[0]?.score ?? 0,
        section: { ...section, pages: matches.map(({ page }) => page) },
      };
    })
    .filter(({ score }) => score > 0)
    .toSorted((a, b) => b.score - a.score)
    .map(({ section }) => section);
}
