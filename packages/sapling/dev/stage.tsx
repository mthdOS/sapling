import { useEffect, useState, type SyntheticEvent } from "react";
import { Phone, Stage, Window } from "../../../compose/packages/ui/stageshow/kit";
import { PHONE } from "./names";

const WIDTH = 1720;
const HEIGHT = 1000;

/** The theme the framed site last chose. Both frames and this page share its storage. */
function useDark(): boolean {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const system = matchMedia("(prefers-color-scheme: dark)");
    const read = () => {
      const next =
        (localStorage.getItem("theme") ?? (system.matches ? "dark" : "light")) === "dark";
      setDark(next);
      document.documentElement.classList.toggle("dark", next);
    };
    read();
    addEventListener("storage", read);
    system.addEventListener("change", read);
    return () => {
      removeEventListener("storage", read);
      system.removeEventListener("change", read);
    };
  }, []);
  return dark;
}

/** The live site at desktop and phone size. The phone follows the page open in the window. */
export function Site() {
  const dark = useDark();
  const [path, setPath] = useState("/");
  const follow = (event: SyntheticEvent<HTMLIFrameElement>) => {
    setPath(event.currentTarget.contentWindow?.location.pathname ?? "/");
  };

  return (
    <div style={{ inlineSize: `min(100%, calc((100svh - 2rem) * ${WIDTH / HEIGHT}))` }}>
      <Stage fill height={HEIGHT} theme={dark ? "dark" : "light"} unframed width={WIDTH}>
        {() => (
          <>
            <Window
              nav
              style={{ position: "absolute", inset: "0 380px 0 0" }}
              url={`${location.host}${path === "/" ? "" : path}`}
            >
              <iframe
                className="block size-full border-0"
                onLoad={follow}
                src="/"
                title="The site in a browser"
              />
            </Window>
            <Phone
              dark={dark}
              style={{ position: "absolute", insetInlineEnd: 0, insetBlockEnd: 0 }}
              wallpaper="var(--background)"
              width={350}
            >
              <iframe
                className="block size-full border-0"
                name={PHONE}
                src={path}
                title="The site on a phone"
              />
            </Phone>
          </>
        )}
      </Stage>
    </div>
  );
}
