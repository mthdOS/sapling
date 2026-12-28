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
import type { Guide } from "../lib/pages";
import { Links } from "./links";
import { Theme } from "./theme";

/** The navigation on narrow screens. */
export function Menu({ guides, path }: { guides: Guide[]; path: string }) {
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
            <Links guides={guides} path={path} size="lg" />
          </nav>
          <div className="mt-6 border-t pt-3">
            <Theme size="lg" />
          </div>
        </DrawerPanel>
      </DrawerPopup>
    </Drawer>
  );
}
