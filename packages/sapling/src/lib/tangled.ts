import { checkPath, orWarn, shortenStars, type Repository } from "./host";

/** Finds the address that `git clone` reads. Tangled redirects it to the server that has the repository. */
async function findServer(href: string, request: typeof fetch): Promise<string> {
  const response = await request(`${href}/info/refs?service=git-upload-pack`, {
    redirect: "manual",
    signal: AbortSignal.timeout(5000),
  });
  const address = response.headers.get("location");
  if (!address) throw new Error(`Tangled answered ${response.status} without an address`);
  return address;
}

async function countStars(server: Promise<string>, request: typeof fetch): Promise<string> {
  // Tangled counts stars under the repository's identifier, which is part of the address.
  const subject = (await server).match(/\/(did:[a-z]+:[\w.:%-]+)\//)?.[1];
  if (!subject) throw new Error("Tangled's address has no identifier");
  const query = new URLSearchParams({ subject });
  const response = await request(
    `https://api.tangled.org/xrpc/org.tangled.feed.countStars?${query}`,
    { signal: AbortSignal.timeout(5000) },
  );
  if (!response.ok) throw new Error(`Tangled answered ${response.status}`);
  // `count` is higher, because it includes repeated stars from one person. Tangled's own pages show this number.
  const { distinctAuthors } = (await response.json()) as { distinctAuthors?: unknown };
  return shortenStars("Tangled", distinctAuthors);
}

/** Finds the highest version among the tags, such as `v1.2.0`. Previews such as `v2.0.0-beta.1` don't count. */
async function findVersion(server: Promise<string>, request: typeof fetch): Promise<string | null> {
  const response = await request(await server, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error(`Tangled answered ${response.status}`);
  // Git's list of branches and tags, one to a line.
  const tags = [...(await response.text()).matchAll(/ refs\/tags\/(v?\d+\.\d+\.\d+)$/gm)];
  const order = new Intl.Collator("en", { numeric: true });
  const versions = tags
    .map(([, tag = ""]) => tag)
    .toSorted((a, b) => order.compare(a.replace("v", ""), b.replace("v", "")));
  return versions.at(-1) ?? null;
}

/** Reads the stars and the latest version of `owner/name` on Tangled. What it can't read is left out. */
export async function readTangled(path: string, request = fetch): Promise<Repository> {
  checkPath("tangled", path);
  const href = `https://tangled.org/${path}`;
  const server = findServer(href, request);
  const [stars, version] = await Promise.all([
    orWarn(path, "star count", countStars(server, request)),
    orWarn(path, "version", findVersion(server, request)),
  ]);
  return { host: "Tangled", href, stars, version };
}
