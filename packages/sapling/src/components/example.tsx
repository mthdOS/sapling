import { createElement, lazy, Suspense, type ComponentType } from "react";

const files = import.meta.glob<{ default: ComponentType }>("@site/demos/*.tsx");
const examples = new Map(
  Object.entries(files).map(([file, load]) => [
    file.split("/").at(-1)?.replace(".tsx", ""),
    createElement(lazy(load)),
  ]),
);

/** Runs the site's `demos/<name>.tsx`. Each demo is its own chunk, loaded when it scrolls into view. */
export function Example({ name }: { name: string }) {
  return <Suspense>{examples.get(name)}</Suspense>;
}
