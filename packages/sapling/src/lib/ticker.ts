import { isMarkdown, markdownOf, pageOf } from "./address";

/** Moves the ticker into the link, then slides it there from where it was on screen, even halfway through a slide. */
function slide(list: HTMLElement, link: HTMLElement): void {
  const ticker = list.querySelector<HTMLElement>("[data-ticker]");
  if (!ticker) return;
  const box = list.getBoundingClientRect();
  // From a link scrolled out of the list, the ticker comes in at the nearest edge.
  const from = Math.min(Math.max(ticker.getBoundingClientRect().top, box.top - 16), box.bottom);
  ticker.style.transition = "none";
  ticker.style.translate = "none";
  link.prepend(ticker);
  const { bottom, top } = link.getBoundingClientRect();
  if (top < box.top || bottom > box.bottom) list.scrollTop += top - box.top - box.height / 2;
  ticker.style.translate = `0 ${from - ticker.getBoundingClientRect().top}px`;
  // Reading the position makes the browser take it as the start of the slide.
  ticker.getBoundingClientRect();
  ticker.style.transition = "";
  ticker.style.translate = "0 0";
}

/** Marks the page in the sidebar and turns the Markdown links to its other view. */
export function point({ pathname }: URL | Location): void {
  const here = pageOf(pathname);
  const list = document.querySelector<HTMLElement>("[data-nav-scroll]");
  const links = [...(list?.querySelectorAll<HTMLAnchorElement>("a") ?? [])];
  const link = links.find((other) => pageOf(other.pathname) === here);
  if (list && link && !link.hasAttribute("aria-current")) {
    for (const old of links) old.removeAttribute("aria-current");
    link.setAttribute("aria-current", "page");
    slide(list, link);
  }

  const open = isMarkdown(pathname);
  for (const view of document.querySelectorAll<HTMLAnchorElement>("[data-view-link]")) {
    const label = open ? "View page" : "View Markdown";
    view.href = open ? here : markdownOf(here);
    view.setAttribute("aria-label", label);
    view.toggleAttribute("data-open", open);
    const text = view.querySelector("[data-view-label]");
    if (text) text.textContent = label;
  }
}
