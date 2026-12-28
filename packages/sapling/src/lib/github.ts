import { checkPath, orWarn, shortenStars, type Repository } from "./host";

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
  return shortenStars("GitHub", stars);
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

/** Reads the stars and the latest release of `owner/name` on GitHub. What it can't read is left out. */
export async function readGitHub(path: string, request = fetch): Promise<Repository> {
  checkPath("github", path);
  const [stars, version] = await Promise.all([
    orWarn(path, "star count", countStars(path, request)),
    orWarn(path, "version", findVersion(path, request)),
  ]);
  return { host: "GitHub", href: `https://github.com/${path}`, stars, version };
}
