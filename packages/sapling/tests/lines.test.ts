import { describe, expect, it } from "vite-plus/test";
import { evenLines } from "../src/lib/lines";

/** Every letter and space is one wide. */
const width = (text: string) => text.length;

describe("evenLines", () => {
  it("keeps a text that fits on one line", () => {
    expect(evenLines("Create a site", 20, width)).toEqual(["Create a site"]);
  });

  it("evens out the fewest lines that fit", () => {
    expect(evenLines("The docs framework by Method Computer", 26, width)).toEqual([
      "The docs framework",
      "by Method Computer",
    ]);
  });

  it("doesn't end a line with the first word of a sentence", () => {
    expect(evenLines("One entry in the menu. The name sets the address.", 28, width)).toEqual([
      "One entry in the menu.",
      "The name sets the address.",
    ]);
  });

  it("leaves a word that is wider than the room to the caller", () => {
    expect(evenLines("An incomprehensibilities test", 10, width)).toBeUndefined();
  });
});
