// @vitest-environment jsdom

import { beforeAll, beforeEach, expect, it, vi } from "vite-plus/test";

vi.mock("astro:transitions/client", () => ({ swapFunctions: { deselectScripts: () => {} } }));
vi.mock("../src/lib/ticker", () => ({ point: () => {} }));
// Every page is ten times as long as its Markdown.
vi.mock("../src/lib/place", () => ({
  carry: (top: number) => (location.pathname.endsWith("/markdown") ? top * 10 : top / 10),
  measure: () => [],
}));

const native = () => {};
let link: HTMLAnchorElement;

beforeAll(async () => {
  Object.defineProperty(document.documentElement, "scrollHeight", { value: 10_000 });
  Object.defineProperty(Document.prototype, "startViewTransition", {
    value: native,
    writable: true,
  });
  vi.stubGlobal("scrollTo", ({ top }: ScrollToOptions) => vi.stubGlobal("scrollY", top));
  const { start } = await import("../src/lib/router");
  start();
});
beforeEach(() => {
  vi.stubGlobal("scrollY", 0);
  history.replaceState(null, "", "/");
  document.body.innerHTML = "<main></main><a data-view-link></a>";
  link = document.querySelector("a")!;
});

/** Changes the page the way Astro's router does. */
async function go(
  path: string,
  {
    by,
    head = "",
    type = "push",
    swipe = false,
  }: { by?: Element; head?: string; type?: string; swipe?: boolean } = {},
) {
  const from = new URL(location.href);
  const to = new URL(path, from);
  const { signal } = new AbortController();
  const shared = { from, navigationType: type, signal, sourceElement: by, to };
  if (type === "traverse") {
    dispatchEvent(Object.assign(new Event("popstate"), { hasUAVisualTransition: swipe }));
  }
  const before = Object.assign(new Event("astro:before-preparation"), shared, {
    loader: async () => {},
  });
  document.dispatchEvent(before);
  await before.loader();
  const newDocument = document.implementation.createHTMLDocument();
  newDocument.head.innerHTML = head;
  newDocument.body.innerHTML = "<main></main>";
  const swap = Object.assign(new Event("astro:before-swap"), shared, { newDocument, swap() {} });
  const update = () => {
    document.dispatchEvent(swap);
    swap.swap();
    history.replaceState(null, "", to);
    document.dispatchEvent(new Event("astro:after-swap"));
  };
  if (swipe) update();
  else await document.startViewTransition(update).finished;
}

const scroll = (top: number) => vi.stubGlobal("scrollY", top);

it("goes back to the exact position when the view changes twice", async () => {
  await go("/edit");
  scroll(385);
  await go("/edit/markdown", { by: link });
  expect(scrollY).toBe(38.5);
  scroll(38);
  await go("/edit", { by: link });
  expect(scrollY).toBe(385);
});

it("does not use the position of another page", async () => {
  await go("/edit");
  scroll(380);
  await go("/edit/markdown", { by: link });
  expect(scrollY).toBe(38);
  await go("/edit", { type: "traverse" });
  await go("/pages", { type: "traverse" });
  scroll(38);
  await go("/pages/markdown", { by: link });
  expect(scrollY).toBe(3.8);
});

it("leaves view transitions to the page after a swipe back", async () => {
  await go("/edit");
  await go("/", { swipe: true, type: "traverse" });
  expect(document.startViewTransition).toBe(native);
});

it("brings along the styles of the next page, linked or written into its head, once", async () => {
  const head = '<link rel="stylesheet" href="/page.css"><style>.grid { display: grid }</style>';
  await go("/edit", { head });
  await go("/", { head });
  expect(document.head.querySelectorAll('link[href="/page.css"]')).toHaveLength(1);
  expect(document.head.querySelectorAll("style")).toHaveLength(1);
});
