import { Button } from "@compose/ui/components/button";
import { Input } from "@compose/ui/components/input";
import { Switch } from "@compose/ui/components/switch";

export default function FocusDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <Input aria-label="Email" className="w-56" placeholder="name@example.com" type="email" />
      <Switch aria-label="Email updates" />
      <Button variant="raised">Subscribe</Button>
    </div>
  );
}
