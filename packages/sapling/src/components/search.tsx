import {
  Command,
  CommandDialog,
  CommandDialogPopup,
  CommandDialogPrimitive,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
  CommandSearch,
} from "@compose/ui/components/command";
import { navigate } from "astro:transitions/client";
import { useEffect, useState } from "react";
import type { Section } from "../lib/pages";

/** Keeps pages that contain every word typed, and puts matches in the title first. */
function rank(_href: string, search: string, [title = "", ...rest]: string[] = []): number {
  const words = search.toLowerCase().split(/\s+/);
  const has = (text: string) => words.every((word) => text.toLowerCase().includes(word));
  if (has(title)) return 1;
  return has([title, ...rest].join(" ")) ? 0.5 : 0;
}

/** Opens from ⌘K, Ctrl K, or any element marked `data-search`. Finds a page by its title, description or headings. */
export function Search({ sections }: { sections: Section[] }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      setOpen((current) => !current);
    };
    const onClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest("[data-search]")) setOpen(true);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("click", onClick);
    };
  }, []);

  // shortcut: every page's headings travel with every page. Past a few hundred pages, fetch an index on first open.
  return (
    <CommandDialog onOpenChange={setOpen} open={open}>
      <CommandDialogPopup>
        <CommandDialogPrimitive.Title className="sr-only">
          Search the docs
        </CommandDialogPrimitive.Title>
        <Command filter={rank} label="Search the docs" loop size="compact">
          <CommandSearch placeholder="Page or heading" />
          <CommandList>
            <CommandEmpty>No page matches. Try a shorter word.</CommandEmpty>
            {sections.map((section) => (
              <CommandGroup heading={section.title} key={section.title}>
                {section.pages.map(({ href, title, description, headings }) => (
                  <CommandItem
                    key={href}
                    keywords={[title, description, ...headings.map(({ text }) => text)]}
                    onSelect={() => {
                      setOpen(false);
                      void navigate(href);
                    }}
                    value={href}
                  >
                    {title}
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </CommandDialogPopup>
    </CommandDialog>
  );
}
