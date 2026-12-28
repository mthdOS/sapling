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
import { useState } from "react";
import type { Section } from "../lib/pages";
import { Links } from "./links";

/** The navigation on narrow screens. */
export function Menu({ sections }: { sections: Section[] }) {
  const [open, setOpen] = useState(false);
  /** The page the menu was last opened on, which it still marks while it closes. */
  const [path, setPath] = useState("");
  const change = (next: boolean) => {
    if (next) setPath(location.pathname);
    setOpen(next);
  };
  return (
    <Drawer onOpenChange={change} open={open} position="right">
      <DrawerTrigger render={<Button aria-label="Open menu" size="icon-lg" variant="ghost" />}>
        <MenuIcon />
      </DrawerTrigger>
      <DrawerPopup showCloseButton>
        <DrawerHeader>
          <DrawerTitle className="font-normal font-serif">Pages</DrawerTitle>
        </DrawerHeader>
        <DrawerPanel>
          <nav
            aria-label="Main"
            className="ps-3"
            onClick={({ target }) => {
              if (target instanceof Element && target.closest("a")) setOpen(false);
            }}
          >
            <Links path={path} sections={sections} size="lg" />
          </nav>
        </DrawerPanel>
      </DrawerPopup>
    </Drawer>
  );
}
