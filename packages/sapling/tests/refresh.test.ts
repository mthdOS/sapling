// @vitest-environment jsdom

import { afterEach, beforeEach, expect, it, vi } from "vite-plus/test";

/** What the server answers for each address. */
let pages: Record<string, string>;
/** Answers wait here until the test lets them go. */
let answers: (() => void)[];

const html = (title: string, text: string) =>
  `<title>${title}</title><div class="prose"><p data-esqia-file="page.mdx">${text}</p></div>`;
const show = (path: string, title: string, text: string) => {
  history.pushState(null, "", path);
  document.title = title;
  document.body.innerHTML = html("", text).replace("<title></title>", "");
};
const text = () => document.querySelector(".prose")?.textContent;
const flush = () => new Promise((resolve) => setTimeout(resolve));
async function answer() {
  await flush();
  for (const send of answers.splice(0)) send();
  await flush();
}

beforeEach(() => {
  vi.resetModules();
  answers = [];
  pages = { "/a": html("A", "a, first"), "/b": html("B", "b") };
  show("/a", "A", "a, first");
  vi.stubGlobal("fetch", async (href: string) => {
    const body = pages[new URL(href).pathname] ?? "";
    await new Promise<void>((resolve) => answers.push(resolve));
    return new Response(body);
  });
});
afterEach(() => vi.unstubAllGlobals());

it("puts a saved change on the open page", async () => {
  const { refresh } = await import("../dev/refresh");
  await answer();
  pages["/a"] = html("A again", "a, second");
  const done = refresh();
  await answer();
  await done;
  expect([document.title, text()]).toEqual(["A again", "a, second"]);
});

it("shows both of two saves close together", async () => {
  const { refresh } = await import("../dev/refresh");
  pages["/a"] = html("A", "a, second");
  const first = refresh();
  pages["/a"] = html("A", "a, third");
  const second = refresh();
  await answer();
  await answer();
  await Promise.all([first, second]);
  expect(text()).toBe("a, third");
});

it("leaves the next page alone when a link is followed before the change arrives", async () => {
  const { refresh } = await import("../dev/refresh");
  await answer();
  pages["/a"] = html("A again", "a, second");
  const done = refresh();
  await flush();
  show("/b", "B", "b");
  document.dispatchEvent(new Event("astro:after-swap"));
  await answer();
  await done;
  expect([document.title, text()]).toEqual(["B", "b"]);

  pages["/b"] = html("B", "b, second");
  const next = refresh();
  await answer();
  await next;
  expect(text()).toBe("b, second");
});
