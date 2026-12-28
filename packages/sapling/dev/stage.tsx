import { useEffect, useState, type SyntheticEvent } from "react";
import { Phone, Stage, Window } from "./frames";
import { PHONE } from "./names";

/** Follows the system's theme, as the framed site does. */
function useSystemTheme(): void {
  useEffect(() => {
    const system = matchMedia("(prefers-color-scheme: dark)");
    const read = () => document.documentElement.classList.toggle("dark", system.matches);
    read();
    system.addEventListener("change", read);
    return () => system.removeEventListener("change", read);
  }, []);
}

/** The live site at desktop and phone size. The phone follows the page open in the window. */
export function Site() {
  useSystemTheme();
  const [path, setPath] = useState("/");
  const follow = (event: SyntheticEvent<HTMLIFrameElement>) => {
    const { contentDocument: page } = event.currentTarget;
    const read = () => setPath(page?.location.pathname ?? "/");
    read();
    // Most links change the page without loading the frame again.
    page?.addEventListener("astro:after-swap", read);
  };

  return (
    <Stage height={1000} width={1720}>
      <Window
        className="absolute inset-y-0 start-0 w-[1340px]"
        url={`${location.host}${path === "/" ? "" : path}`}
      >
        {/* react-doctor-disable-next-line react-doctor/iframe-missing-sandbox -- this is the site itself, which needs its scripts and origin */}
        <iframe className="w-full flex-1" onLoad={follow} src="/" title="The site in a browser" />
      </Window>
      <Phone className="absolute end-0 bottom-0 h-[740px] w-[350px]">
        {/* react-doctor-disable-next-line react-doctor/iframe-missing-sandbox -- this is the site itself, which needs its scripts and origin */}
        <iframe className="size-full" name={PHONE} src={path} title="The site on a phone" />
      </Phone>
    </Stage>
  );
}
