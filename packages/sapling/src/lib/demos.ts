const sources = import.meta.glob<string>("@site/demos/*.tsx", {
  eager: true,
  import: "default",
  query: "?raw",
});
const byName = new Map(
  Object.entries(sources).map(([file, source]) => [file.split("/").at(-1), source.trim()]),
);

/** The source of `demos/<name>.tsx`, as the reader would paste it. */
export function demoSource(name: string): string {
  const source = byName.get(`${name}.tsx`);
  if (!source) throw new Error(`No demo at demos/${name}.tsx.`);
  return source;
}
