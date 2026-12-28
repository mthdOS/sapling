import SearchIcon from "@compose/symbols/icons/magnifying-glass";
import { Button } from "@compose/ui/components/button";

export default function ButtonIcon() {
  return (
    <Button aria-label="Search projects" size="icon" variant="raised">
      <SearchIcon />
    </Button>
  );
}
