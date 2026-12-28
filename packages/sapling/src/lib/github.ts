/** A repository on GitHub, as the link to it shows it. */
export interface Repository {
  href: string;
  /** Shortened from a thousand, as in `1.2k`. Missing when GitHub didn't give the number. */
  stars?: string;
}

const PATH = /^[\w.-]+\/[\w.-]+$/;

const compact = new Intl.NumberFormat("en", { maximumFractionDigits: 1, notation: "compact" });

async function countStars(path: string, request: typeof fetch): Promise<number> {
  const token = process.env.GITHUB_TOKEN;
  const response = await request(`https://api.github.com/repos/${path}`, {
    headers: {
      Accept: "application/vnd.github+json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  const { stargazers_count: stars } = (await response.json()) as { stargazers_count?: unknown };
  if (typeof stars !== "number") throw new Error("GitHub's answer has no star count");
  return stars;
}

/** Reads the star count of `owner/name`. Without it the site still builds, and the link shows no number. */
export async function readRepository(path: string, request = fetch): Promise<Repository> {
  if (!PATH.test(path)) {
    throw new Error(`Set github in docs.config.ts to "owner/name". "${path}" is not in that form.`);
  }
  const href = `https://github.com/${path}`;
  try {
    return { href, stars: compact.format(await countStars(path, request)).toLowerCase() };
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    console.warn(`The GitHub link has no star count: ${reason} for ${path}.`);
    return { href };
  }
}

/** What a screen reader says for the link. */
export function describeRepository(name: string, { stars }: Repository): string {
  if (!stars) return `${name} on GitHub`;
  return `${name} on GitHub, ${stars} ${stars === "1" ? "star" : "stars"}`;
}
