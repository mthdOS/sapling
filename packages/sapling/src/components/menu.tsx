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
import type { Section } from "../lib/pages";
import { Links } from "./links";

/** The navigation on narrow screens. */
export function Menu({ sections, path }: { sections: Section[]; path: string }) {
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
          </nav>
        </DrawerPanel>
      </DrawerPopup>
    </Drawer>
  );
}
