import { pageOf } from "../lib/address";
import type { Section } from "../lib/pages";

interface Props {
  sections: Section[];
  /** The address of the open page, or of its Markdown. */
  path: string;
  /** `lg` gives each row a finger's height, for the menu on narrow screens. */
  size?: "sm" | "lg";
}

const LABEL = "mb-1 text-muted-foreground text-xs";
const LINK =
  "relative block text-muted-foreground transition-colors duration-(--duration-control) before:absolute before:-start-3 before:w-0.5 before:bg-foreground before:opacity-0 hover:text-foreground aria-[current=page]:text-foreground aria-[current=page]:before:opacity-100";
const SIZE = {
  sm: "py-1 text-sm before:inset-y-1.5",
  lg: "py-2.5 text-ui before:inset-y-2.5",
};

/** The pages under their headings. The bar beside a row marks the open page. */
export function Links({ sections, path, size = "sm" }: Props) {
  const here = pageOf(path);
  return sections.map((section) => (
    <section className="not-first:mt-6" key={section.title}>
      <h2 className={LABEL}>{section.title}</h2>
      <ul>
        {section.pages.map(({ href, title }) => (
          <li key={href}>
            <a
              aria-current={here === href ? "page" : undefined}
              className={`${LINK} ${SIZE[size]}`}
              href={href}
            >
              {title}
            </a>
          </li>
        ))}
      </ul>
    </section>
  ));
}
