import MenuIcon from "@compose/symbols/icons/bars-three";
import { Button } from "@compose/ui/components/button";
import {
  Drawer,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
  DrawerTrigger,
} from "@compose/ui/components/drawer";
import type { Repository } from "../lib/github";
import type { Section } from "../lib/pages";
import { GitHub } from "./github";
import { Links } from "./links";

interface Props {
  sections: Section[];
  path: string;
  /** The site's name. */
  name: string;
  repository?: Repository;
}

/** The navigation on narrow screens. */
export function Menu({ sections, path, name, repository }: Props) {
  return (
    <Drawer position="right">
      <DrawerTrigger render={<Button aria-label="Open menu" size="icon-lg" variant="ghost" />}>
        <MenuIcon />
      </DrawerTrigger>
      <DrawerPopup showCloseButton>
        <DrawerHeader>
          <DrawerTitle className="font-normal font-serif">Pages</DrawerTitle>
        </DrawerHeader>
        <DrawerPanel>
          <nav aria-label="Main" className="ps-3">
            <Links sections={sections} path={path} size="lg" />
            {repository && (
              <GitHub
                className="mt-6 flex w-fit items-center gap-2 py-2.5 text-muted-foreground text-ui transition-colors duration-(--duration-control) hover:text-foreground"
                labelled
                name={name}
                repository={repository}
              />
            )}
          </nav>
        </DrawerPanel>
      </DrawerPopup>
    </Drawer>
  );
}
