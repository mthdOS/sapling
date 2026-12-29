import site from "@site/docs.config";
import type { CardText } from "../components/card";
import type { Page } from "./read";

/** What a shared link to the page says. The first page stands for the whole site, so it has the site's own words. */
export function shareText({ description, href, section, title }: Page) {
  if (href !== "/") return { title, description, section };
  return {
    title: site.share?.title ?? site.name,
    description: site.share?.description ?? description,
  };
}

/** What the page's image says. The first page's has only the name and the title. */
export function cardText(page: Page): CardText {
  const { title, ...rest } = shareText(page);
  return page.href === "/" ? { title } : { title, ...rest };
}
