import { describe, expect, it } from "vite-plus/test";
import { carry } from "../src/lib/place";

const page = [{ top: 0 }, { id: "logo", top: 400 }, { id: "icons", top: 1000 }, { top: 1400 }];
const markdown = [{ top: 0 }, { id: "logo", top: 100 }, { id: "icons", top: 200 }, { top: 300 }];

describe("carry", () => {
  it("keeps the same share of the same section", () => {
    expect(carry(700, page, markdown)).toBe(150);
    expect(carry(150, markdown, page)).toBe(700);
  });

  it("starts at the top", () => {
    expect(carry(0, page, markdown)).toBe(0);
  });

  it("goes by the heading's id, not its position", () => {
    const [start, , icons, end] = markdown;
    expect(carry(1200, page, [start!, icons!, end!])).toBe(250);
  });
});
