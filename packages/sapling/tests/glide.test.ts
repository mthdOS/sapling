// @vitest-environment jsdom

import { afterEach, beforeAll, beforeEach, expect, it, vi } from "vite-plus/test";

const ended = vi.fn();
let destination: () => string | undefined;

beforeAll(async () => {
  vi.useFakeTimers();
  vi.stubGlobal("scrollTo", ({ top }: ScrollToOptions) => vi.stubGlobal("scrollY", top));
  const glide = await import("../src/lib/glide");
  ({ destination } = glide);
  glide.startGliding();
  document.documentElement.addEventListener("glideend", ended);
});
beforeEach(() => {
  document.body.innerHTML = '<a href="#usage">Usage</a><h2 id="usage">Usage</h2>';
  vi.stubGlobal("scrollY", 300);
  document.querySelector("a")!.click();
  ended.mockClear();
});
afterEach(() => vi.runAllTimers());

it("goes to the section that a link names", () => {
  expect(destination()).toBe("usage");
});

it("keeps going when the router announces the link itself, which has no state", () => {
  dispatchEvent(new PopStateEvent("popstate", { state: null }));
  expect(destination()).toBe("usage");
});

it.each([
  ["the page arrives", () => dispatchEvent(new Event("scrollend"))],
  ["someone turns the wheel", () => dispatchEvent(new Event("wheel"))],
  [
    "someone goes back",
    () => dispatchEvent(new PopStateEvent("popstate", { state: { index: 0 } })),
  ],
  [
    "someone opens another page",
    () => document.dispatchEvent(new Event("astro:before-preparation")),
  ],
])("ends once when %s", (_, happen) => {
  happen();
  happen();
  expect(destination()).toBeUndefined();
  expect(ended).toHaveBeenCalledOnce();
});

it("returns to where going back left the page, even if the browser scrolls on for a moment", () => {
  dispatchEvent(new PopStateEvent("popstate", { state: { index: 0 } }));
  vi.stubGlobal("scrollY", 450);
  vi.runAllTimers();
  expect(scrollY).toBe(300);
});

it("leaves a page that opens within a frame where the router put it", () => {
  document.dispatchEvent(new Event("astro:before-preparation"));
  vi.stubGlobal("scrollY", 0);
  document.dispatchEvent(new Event("astro:after-swap"));
  vi.runAllTimers();
  expect(scrollY).toBe(0);
});
