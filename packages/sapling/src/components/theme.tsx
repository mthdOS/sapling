import MoonIcon from "@compose/symbols/icons/moon";
import SunIcon from "@compose/symbols/icons/sun";
import { Button } from "@compose/ui/components/button";

/** Names the theme it switches to. The script in `shell.astro` does the switching, so this can stay static HTML. */
export function Theme({ size = "sm" }: { size?: "sm" | "lg" }) {
  return (
    <Button className="font-normal" data-theme-toggle size={size} variant="ghost-muted">
      <span className="contents dark:hidden">
        <MoonIcon />
        Dark theme
      </span>
      <span className="hidden dark:contents">
        <SunIcon />
        Light theme
      </span>
    </Button>
  );
}
