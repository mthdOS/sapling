import site from "@site/docs.config";
import { readGitHub } from "./github";
import type { Repository } from "./host";
import { readTangled } from "./tangled";

async function findRepository(): Promise<Repository | undefined> {
  if (site.github) return readGitHub(site.github);
  if (site.tangled) return readTangled(site.tangled);
  return undefined;
}

/** The site's repository, if it names one. What the footer shows of it is read once, when the site is built. */
export const repository = await findRepository();

/**
 * The repository with the releases. A mirror on GitHub may have the code and no releases. If GitHub didn't answer, it may
 * still have a newer one than Tangled, so the footer shows no version.
 */
export const released =
  site.github && site.tangled && repository?.version === null
    ? await readTangled(site.tangled)
    : repository;
