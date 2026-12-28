import { Button } from "@compose/ui/components/button";

export default function ButtonDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button>Publish</Button>
      <Button variant="secondary">Save draft</Button>
      <Button variant="raised">Preview</Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="destructive">Delete post</Button>
    </div>
  );
}
