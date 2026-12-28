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
  "relative block text-muted-foreground transition-colors duration-(--duration-control) hover:text-foreground aria-[current=page]:text-foreground";
const SIZE = {
  sm: "py-1 text-sm",
  lg: "py-2.5 text-ui",
};
const TICKER =
  "absolute w-0.5 bg-foreground transition-[translate] duration-(--duration-overlay) ease-standard forced-colors:bg-[Highlight]";
const TICKER_SIZE = { sm: "inset-y-1.5 -start-2", lg: "inset-y-2.5 -start-3" };

/** The pages under their headings. The ticker beside a row marks the open page, and slides in the sidebar. */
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
              {here === href && (
                <span
                  aria-hidden="true"
                  className={`${TICKER} ${TICKER_SIZE[size]}`}
                  data-ticker=""
                />
              )}
              {title}
            </a>
          </li>
        ))}
      </ul>
    </section>
  ));
}
