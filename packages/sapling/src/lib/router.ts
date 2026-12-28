import { swapFunctions } from "astro:transitions/client";
import { isMarkdown, pageOf } from "./address";
import { startGliding } from "./glide";
import { carry, measure } from "./place";
import { point } from "./ticker";

/** What differs between pages: the reading column and the margin beside it. Everything else stays as it is. */
const REGIONS = ["main", "[data-margin]"];
/** What the head says about one page. The rest of the head is the same on all of them. */
const ABOUT =
  'meta[name="description"], meta[name^="twitter:"], meta[property], link[rel="canonical"], link[rel="alternate"]';
/** Astro links a page's large stylesheets and writes the small ones into its head. */
const STYLES = 'link[rel="stylesheet"], style';
/** Longer than any fade. Firefox sometimes never reports the end of a fade that turned around midway. */
const PATIENCE = 250;

const root = document.documentElement;

/** Where to scroll once a page and its Markdown have swapped. Unset, the router decides. */
let place: number | undefined;
/**
 * Where the last change between a page and its Markdown left both, and the address it went to. Changing back from there
 * without scrolling is then exact.
 */
let last: { from: number; to: number; pathname: string } | undefined;

/** The newest click, and the one whose page is going in. They differ when a second click comes midway. */
let newest: AbortSignal | undefined;
let swapping: AbortSignal | undefined;

const samePage = (from: URL, to: URL) => pageOf(from.pathname) === pageOf(to.pathname);
const sameView = (from: URL, to: URL) =>
  samePage(from, to) && isMarkdown(from.pathname) === isMarkdown(to.pathname);

/** What globals.css fades. */
const content = () => REGIONS.flatMap((region) => [...document.querySelectorAll(`${region} > *`)]);

async function leave(): Promise<void> {
  root.dataset["switching"] = "";
  const fades = content().flatMap((part) => part.getAnimations());
  await Promise.race([
    Promise.allSettled(fades.map(({ finished }) => finished)),
    new Promise((resolve) => setTimeout(resolve, PATIENCE)),
  ]);
}

function enter(): void {
  // Reading a style makes the browser take the hidden state as the start of the fade.
  for (const part of content()) void getComputedStyle(part).opacity;
  delete root.dataset["switching"];
}

const keepViewTransitions = () => Reflect.deleteProperty(document, "startViewTransition");

/**
 * Makes the router's next change of page a plain one. It would run in a view transition, and while one starts and ends
 * the browser ignores clicks on the page. Demos can still start their own: this answers one call, then steps aside.
 */
function skipViewTransition(): void {
  if (!("startViewTransition" in document)) return;
  document.startViewTransition = (options) => {
    keepViewTransitions();
    const update = typeof options === "function" ? options : options?.update;
    const done = Promise.resolve().then(async () => {
      await update?.();
    });
    return {
      finished: done,
      ready: done,
      skipTransition: () => {},
      types: new Set<string>(),
      updateCallbackDone: done,
    } as unknown as ViewTransition;
  };
}

const nameOf = (sheet: Element) => sheet.getAttribute("href") ?? sheet.textContent;

/** Puts the content of the next page in this document. */
function replace(next: Document): void {
  swapFunctions.deselectScripts(next);
  document.title = next.title;
  for (const old of document.head.querySelectorAll(ABOUT)) old.remove();
  document.head.append(...next.head.querySelectorAll(ABOUT));
  // Styles only add up. The ones on this page may belong to the parts that stay.
  const known = new Set([...document.head.querySelectorAll(STYLES)].map(nameOf));
  for (const sheet of next.head.querySelectorAll(STYLES)) {
    if (!known.has(nameOf(sheet))) document.head.append(sheet);
  }
  for (const region of REGIONS) {
    const [old, fresh] = [document, next].map((page) => page.querySelector(region));
    if (old && fresh) old.replaceChildren(...fresh.childNodes);
  }
}

/** Makes a link change only the content of the page. Astro's router loads the page and keeps the history. */
export function start(): void {
  /** Set while the browser shows its own animation for a swipe back, which a second one would repeat. */
  let swiped = false;
  addEventListener("popstate", (event) => (swiped = event.hasUAVisualTransition), {
    capture: true,
  });

  document.addEventListener("astro:before-preparation", (event) => {
    const { from, loader, navigationType, signal, to } = event;
    const still = sameView(from, to) || (swiped && navigationType === "traverse");
    swiped = false;
    newest = signal;
    point(to);
    event.loader = async () => {
      await loader();
      if (!still && !signal.aborted && !event.defaultPrevented) await leave();
      if (!signal.aborted && !event.defaultPrevented) skipViewTransition();
    };
    // Another click takes over: the content comes back unless that one fades it too.
    signal.addEventListener("abort", () => {
      keepViewTransitions();
      delete root.dataset["switching"];
      point(location);
    });
  });

  document.addEventListener("astro:before-swap", (event) => {
    const { from, navigationType, newDocument, signal, sourceElement, to } = event;
    swapping = signal;
    event.swap = () => {
      const focused = document.activeElement;
      if (sourceElement?.matches("[data-view-link]") && samePage(from, to)) {
        const top = scrollY;
        const stops = measure();
        replace(newDocument);
        // Firefox scrolls to parts of a pixel at the end of a page.
        const back =
          last?.pathname === from.pathname && Math.abs(last.to - top) < 1 ? last.from : undefined;
        const end = root.scrollHeight - root.clientHeight;
        place = Math.min(back ?? carry(top, stops, measure()), end);
        last = { from: top, pathname: to.pathname, to: place };
      } else {
        replace(newDocument);
        if (navigationType !== "traverse") last = undefined;
      }
      // Focus on something that has gone moves to the new content.
      if (focused !== document.activeElement) {
        document.querySelector<HTMLElement>("main")?.focus({ preventScroll: true });
      }
    };
  });

  document.addEventListener("astro:after-swap", () => {
    // The router adds one announcement for each page and expects the body to be replaced.
    for (const old of document.querySelectorAll(".astro-route-announcer")) old.remove();
    if (place !== undefined) scrollTo({ top: place, behavior: "instant" });
    place = undefined;
    // After a swipe back the router starts no view transition, so the stand-in is still waiting for one.
    keepViewTransitions();
    if (swapping !== newest) return;
    point(location);
    enter();
  });

  // A page kept in memory by the browser comes back as it was left, which may be halfway through a fade.
  addEventListener("pageshow", ({ persisted }) => {
    if (persisted) enter();
  });

  // Text wraps again at another width, so the same position shows something else.
  addEventListener("resize", () => (last = undefined));

  startGliding();
}
