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
import { search } from "../lib/search";

/** The field and its results. Closing the dialog removes them, so the next search starts empty. */
function Palette({
  sections,
  onChoose,
}: {
  sections: Section[];
  onChoose: (href: string) => void;
}) {
  const [query, setQuery] = useState("");

  // `Command` sorts its items before the ones a new search adds are on the page, so the order is decided here.
  return (
    <Command label="Search the docs" loop shouldFilter={false} size="compact">
      <CommandSearch
        enterKeyHint="go"
        onValueChange={setQuery}
        placeholder="Page or heading"
        value={query}
      />
      <CommandList>
        <CommandEmpty>No page matches. Try a shorter word.</CommandEmpty>
        {search(sections, query).map((section) => (
          <CommandGroup heading={section.title} key={section.title}>
            {section.pages.map(({ href, title }) => (
              <CommandItem key={href} onSelect={() => onChoose(href)} value={href}>
                {title}
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
    </Command>
  );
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
        <Palette
          onChoose={(href) => {
            setOpen(false);
            void navigate(href);
          }}
          sections={sections}
        />
      </CommandDialogPopup>
    </CommandDialog>
  );
}
