import site from "@site/docs.config";
import type { CardText } from "../components/card";
import type { Page } from "./read";

/** What a shared link to the page says. The first page stands for the whole site, so it has the site's own words. */
export function shareText({ description, href, section, title }: Page): CardText {
  if (href !== "/") return { title, description, section };
  return {
    title: site.share?.title ?? site.name,
    description: site.share?.description ?? description,
  };
}
