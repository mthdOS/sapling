import { checkPath, orWarn, shortenStars, type Repository } from "./host";

/**
 * Finds the identifier that Tangled counts a repository's stars under. The address that `git clone` reads redirects to
 * the server that has the repository, and the identifier is in that address.
 */
async function findIdentifier(href: string, request: typeof fetch): Promise<string> {
  const response = await request(`${href}/info/refs?service=git-upload-pack`, {
    redirect: "manual",
    signal: AbortSignal.timeout(5000),
  });
  const identifier = response.headers.get("location")?.match(/\/(did:[a-z]+:[\w.:%-]+)\//)?.[1];
  if (!identifier) throw new Error(`Tangled answered ${response.status} without an identifier`);
  return identifier;
}

async function countStars(href: string, request: typeof fetch): Promise<string> {
  const subject = await findIdentifier(href, request);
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

/** Reads the stars of `owner/name` on Tangled. They are left out if it can't. */
export async function readTangled(path: string, request = fetch): Promise<Repository> {
  checkPath("tangled", path);
  const href = `https://tangled.org/${path}`;
  const stars = await orWarn(path, "star count", countStars(href, request));
  return { host: "Tangled", href, stars };
}
