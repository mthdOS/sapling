import { Button } from "@compose/ui/components/button";
import { Menu, MenuItem, MenuPopup, MenuSeparator, MenuTrigger } from "@compose/ui/components/menu";

export default function MenuDemo() {
  return (
    <Menu>
      <MenuTrigger render={<Button variant="raised" />}>Project actions</MenuTrigger>
      <MenuPopup>
        <MenuItem>Rename</MenuItem>
        <MenuItem>Duplicate</MenuItem>
        <MenuSeparator />
        <MenuItem variant="destructive">Move to trash</MenuItem>
      </MenuPopup>
    </Menu>
  );
}
