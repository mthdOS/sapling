const BLOCK = ".prose [data-esqia-file]";

async function load(): Promise<Document> {
  const response = await fetch(location.href, { cache: "no-store" });
  if (!response.ok) throw new Error(`${location.pathname} answered ${response.status}.`);
  return new DOMParser().parseFromString(await response.text(), "text/html");
}

/** The page as the server last sent it. The live page differs, since its demos have started and it may be mid-edit. */
let before = load();
document.addEventListener("astro:after-swap", () => {
  before = load();
});

/** Brings the open page up to date with its MDX, keeping scroll, running demos and the open editor. */
export async function refresh(): Promise<void> {
  let page = before;
  try {
    const previous = await page;
    // Another page has come in, or a refresh that began after this save has.
    if (page !== before) return;
    page = before = load();
    const next = await page;
    if (page !== before) return;
    document.title = next.title;
    patchBlocks(previous, next);
    for (const region of document.querySelectorAll<HTMLElement>("[data-refresh]")) {
      const selector = `[data-refresh="${region.dataset["refresh"]}"]`;
      const fresh = next.querySelector(selector);
      if (fresh && !same(fresh, previous.querySelector(selector))) fill(region, fresh);
    }
    // The outline marks the heading being read when it hears a scroll.
    dispatchEvent(new Event("scroll"));
  } catch {
    if (page !== before) return;
    // The page no longer compiles. A reload shows Astro's error.
    location.reload();
  }
}

const same = (a?: Element | null, b?: Element | null) => a?.innerHTML === b?.innerHTML && !!a;

/** Puts a copy of the source's children in the target. */
function fill(target: Element, source: Element): void {
  target.replaceChildren(...document.importNode(source, true).childNodes);
}

/** Updates changed blocks in place, as Esqia expects: it follows a block by its element and version. */
function patchBlocks(previous: Document, next: Document): void {
  const live = [...document.querySelectorAll(BLOCK)];
  const old = [...previous.querySelectorAll(BLOCK)];
  const fresh = [...next.querySelectorAll(BLOCK)];
  if (live.length !== old.length || live.length === 0) return location.reload();

  const shorter = Math.min(old.length, fresh.length);
  let start = 0;
  while (start < shorter && same(old[start], fresh[start])) start++;
  let end = 0;
  while (end < shorter - start && same(old.at(-1 - end), fresh.at(-1 - end))) end++;
  for (let index = 0; index < start; index++) stamp(live[index], fresh[index]);
  for (let index = 1; index <= end; index++) stamp(live.at(-index), fresh.at(-index));

  // Between the unchanged start and end: update pairs, then add or remove what is left over.
  let last = live[start - 1];
  const oldEnd = old.length - end;
  const freshEnd = fresh.length - end;
  for (let index = start; index < Math.max(oldEnd, freshEnd); index++) {
    const block = index < freshEnd ? fresh[index] : undefined;
    const target = index < oldEnd ? live[index] : undefined;
    if (block && target) {
      if (!same(old[index], block)) fill(target, block);
      stamp(target, block);
      last = target;
    } else if (block) {
      const added = document.importNode(block, true);
      if (last) last.after(added);
      else live[0]?.before(added);
      last = added;
    } else {
      target?.remove();
    }
  }
}

/** Copies the block's position in the file and the file's version. */
function stamp(target?: Element, source?: Element): void {
  for (const { name, value } of source?.attributes ?? []) {
    if (name.startsWith("data-esqia-")) target?.setAttribute(name, value);
  }
}
