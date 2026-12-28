const root = document.documentElement;
/** How long to wait for a scroll to start. A link to the place on screen starts none. */
const PATIENCE = 500;
/** Without `scrollend`, which Safari has had since version 26.2, a scroll that is still for this long has arrived. */
const STILL = 120;
const reportsEnd = "onscrollend" in window;

let timer: ReturnType<typeof setTimeout> | undefined;

/** The id of the section that the page is on its way to, after a click on a link to it. */
export const destination = (): string | undefined => root.dataset["gliding"];

function arrive(): void {
  clearTimeout(timer);
  delete root.dataset["gliding"];
}

/** The section of this page that a link leads to. */
function sectionOf({ hash, pathname, search }: HTMLAnchorElement): string | undefined {
  if (!hash || pathname !== location.pathname || search !== location.search) return undefined;
  const id = decodeURIComponent(hash.slice(1));
  return document.getElementById(id) ? id : undefined;
}

/**
 * Makes a link to a section of this page scroll there. The router and the browser do the scrolling, and globals.css makes
 * it smooth while the page has `data-gliding`. Everything else, such as going back, still jumps.
 */
export function startGliding(): void {
  // Before the router hears the click, because it moves the page at once.
  addEventListener(
    "click",
    (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element && event.target.closest("a");
      const section = link && sectionOf(link);
      if (!section) return;
      root.dataset["gliding"] = section;
      clearTimeout(timer);
      timer = setTimeout(arrive, PATIENCE);
    },
    { capture: true },
  );
  addEventListener(
    "scroll",
    () => {
      if (!destination()) return;
      clearTimeout(timer);
      if (!reportsEnd) timer = setTimeout(arrive, STILL);
    },
    { passive: true },
  );
  addEventListener("scrollend", arrive);
  // Someone who scrolls has taken over.
  for (const type of ["wheel", "touchmove"]) addEventListener(type, arrive, { passive: true });
}
