import { StarFilledIcon } from "@compose/symbols/unicode";
import { describeRepository, type Repository } from "../lib/host";
import { GitHub } from "./github";
import { Tangled } from "./tangled";

const logos = { GitHub, Tangled };

interface Props {
  /** The site's name, for screen readers. */
  name: string;
  repository: Repository;
}

/** A link to the site's repository, with its stars. */
export function RepositoryLink({ name, repository }: Props) {
  const { host, href, stars } = repository;
  const Logo = logos[host];
  return (
    <a
      aria-label={describeRepository(name, repository)}
      className="inline-flex items-center gap-2 py-2 text-sm transition-colors duration-(--duration-control) hover:text-foreground"
      href={href}
    >
      <Logo className="size-4 shrink-0" />
      {host}
      {stars && (
        <span className="inline-flex items-center gap-1 text-xs">
          <StarFilledIcon aria-hidden="true" className="size-3" />
          {stars}
        </span>
      )}
    </a>
  );
}
