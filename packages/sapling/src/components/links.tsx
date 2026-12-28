import type { Guide } from "../lib/pages";

interface Props {
  guides: Guide[];
  /** The address of the open page. */
  path: string;
  /** `lg` gives each row a finger's height, for the menu on narrow screens. */
  size?: "sm" | "lg";
}

const LABEL = "mb-1 text-muted-foreground text-xs";
const LINK =
  "relative block text-muted-foreground transition-colors duration-(--duration-control) before:absolute before:-start-3 before:w-0.5 before:bg-foreground before:opacity-0 hover:text-foreground aria-[current=page]:text-foreground aria-[current=page]:before:opacity-100 data-open:text-foreground";
const SIZE = {
  sm: "py-1 text-sm before:inset-y-1.5",
  lg: "py-2.5 text-ui before:inset-y-2.5",
};

/** Every product, if there are several, then the pages of the one being read. The bar beside a row marks the open page. */
export function Links({ guides, path, size = "sm" }: Props) {
  const here = path.replace(/\/$/, "") || "/";
  const several = guides.length > 1;
  const open = several ? guides.find(({ id }) => id === here.split("/")[1]) : guides[0];
  const link = `${LINK} ${SIZE[size]}`;
  return (
    <>
      {several && (
        <section>
          <h2 className={LABEL}>Products</h2>
          <ul>
            {guides.map((guide) => (
              <li key={guide.id}>
                <a className={link} data-open={guide === open ? "" : undefined} href={guide.href}>
                  {guide.name}
                  {guide === open && <span className="sr-only"> (open)</span>}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      {open?.sections.map((section) => (
        <section className="not-first:mt-6" key={section.title}>
          <h2 className={LABEL}>{section.title}</h2>
          <ul>
            {section.pages.map(({ href, title }) => (
              <li key={href}>
                <a aria-current={here === href ? "page" : undefined} className={link} href={href}>
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
