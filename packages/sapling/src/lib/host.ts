/** A repository, as the footer shows it. */
export interface Repository {
  host: "GitHub" | "Tangled";
  href: string;
  /** Shortened from a thousand, as in `1.2k`. Missing when the host didn't give the number. */
  stars?: string;
  /** The latest release, as its tag names it. `null` without a release, and missing when the host didn't answer. */
  version?: string | null;
}

const PATH = /^[\w.-]+\/[\w.-]+$/;

/** Stops the build unless the option in `docs.config.ts` is in the form `owner/name`. */
export function checkPath(option: string, path: string): void {
  if (PATH.test(path)) return;
  throw new Error(
    `Set ${option} in docs.config.ts to "owner/name". "${path}" is not in that form.`,
  );
}

const compact = new Intl.NumberFormat("en", { maximumFractionDigits: 1, notation: "compact" });

/** Shortens a star count from a host's answer, which has to be a number. */
export function shortenStars(host: Repository["host"], stars: unknown): string {
  if (typeof stars !== "number") throw new Error(`${host}'s answer has no star count`);
  return compact.format(stars).toLowerCase();
}

/** Waits for a reading, and leaves it out with a warning if it fails, so that the site still builds. */
export async function orWarn<Reading>(
  path: string,
  missing: string,
  reading: Promise<Reading>,
): Promise<Reading | undefined> {
  try {
    return await reading;
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    console.warn(`The footer has no ${missing}: ${reason} for ${path}.`);
    return undefined;
  }
}

/** The page about the latest release, with its notes. */
export function releasePage({ host, href, version }: Repository): string {
  return `${href}/${host === "GitHub" ? "releases/tag" : "tags"}/${version}`;
}

/** What a screen reader says for the link. */
export function describeRepository(name: string, { host, stars }: Repository): string {
  if (!stars) return `${name} on ${host}`;
  return `${name} on ${host}, ${stars} ${stars === "1" ? "star" : "stars"}`;
}
