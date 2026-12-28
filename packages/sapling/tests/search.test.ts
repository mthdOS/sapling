import { describe, expect, it } from "vite-plus/test";
import type { Section } from "../src/lib/pages";
import { search } from "../src/lib/search";

const page = (title: string, description: string, headings: string[] = []) => ({
  href: `/${title.toLowerCase()}`,
  title,
  description,
  headings: headings.map((text) => ({ depth: 2 as const, id: text.toLowerCase(), text })),
});

const sections = [
  { title: "Start", pages: [page("Introduction", "What it does and how to deploy it.")] },
  {
    title: "Build",
    pages: [
      page("Configuration", "Every setting.", ["Link previews"]),
      page("Preview", "See the site on a phone."),
      page("Deploy", "Put the site online."),
    ],
  },
] as Section[];

const found = (query: string) =>
  search(sections, query).map(({ title, pages }) => [title, ...pages.map((page) => page.title)]);

describe("search", () => {
  it("puts a match in the title before one in a heading", () => {
    expect(found("preview")).toEqual([["Build", "Preview", "Configuration"]]);
  });

  it("puts the section with a match in a title first", () => {
    expect(found("deploy")).toEqual([
      ["Build", "Deploy"],
      ["Start", "Introduction"],
    ]);
  });

  it("needs every word, in any case and order", () => {
    expect(found("PHONE  preview")).toEqual([["Build", "Preview"]]);
    expect(found("preview zebra")).toEqual([]);
  });

  it("lists every page without a search", () => {
    expect(search(sections, " ")).toEqual(sections);
  });
});
