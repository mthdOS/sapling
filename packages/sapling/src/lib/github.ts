/** A repository on GitHub, as the link to it shows it. */
export interface Repository {
  href: string;
  /** Shortened from a thousand, as in `1.2k`. Missing when GitHub didn't give the number. */
  stars?: string;
  /** The latest release, as its tag names it. Missing without a release, or when GitHub didn't give one. */
  version?: string;
}

const PATH = /^[\w.-]+\/[\w.-]+$/;

const compact = new Intl.NumberFormat("en", { maximumFractionDigits: 1, notation: "compact" });

function ask(path: string, request: typeof fetch): Promise<Response> {
  const token = process.env.GITHUB_TOKEN;
  return request(`https://api.github.com/repos/${path}`, {
    headers: {
      Accept: "application/vnd.github+json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    signal: AbortSignal.timeout(5000),
  });
}

async function countStars(path: string, request: typeof fetch): Promise<string> {
  const response = await ask(path, request);
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  const { stargazers_count: stars } = (await response.json()) as { stargazers_count?: unknown };
  if (typeof stars !== "number") throw new Error("GitHub's answer has no star count");
  return compact.format(stars).toLowerCase();
}

async function findVersion(path: string, request: typeof fetch): Promise<string | undefined> {
  const response = await ask(`${path}/releases/latest`, request);
  // GitHub's answer for a repository that has no releases.
  if (response.status === 404) return undefined;
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  const { tag_name: tag } = (await response.json()) as { tag_name?: unknown };
  if (typeof tag !== "string") throw new Error("GitHub's answer has no tag");
  return tag;
}

/** Reads the stars and the latest release of `owner/name`. The site still builds without them, and leaves them out. */
export async function readRepository(path: string, request = fetch): Promise<Repository> {
  if (!PATH.test(path)) {
    throw new Error(`Set github in docs.config.ts to "owner/name". "${path}" is not in that form.`);
  }
  const href = `https://github.com/${path}`;
  const orWarn = async (reading: Promise<string | undefined>, missing: string) => {
    try {
      return await reading;
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      console.warn(`The footer has no ${missing}: ${reason} for ${path}.`);
      return undefined;
    }
  };
  const [stars, version] = await Promise.all([
    orWarn(countStars(path, request), "star count"),
    orWarn(findVersion(path, request), "version"),
  ]);
  return { href, stars, version };
}

/** What a screen reader says for the link. */
export function describeRepository(name: string, { stars }: Repository): string {
  if (!stars) return `${name} on GitHub`;
  return `${name} on GitHub, ${stars} ${stars === "1" ? "star" : "stars"}`;
}
