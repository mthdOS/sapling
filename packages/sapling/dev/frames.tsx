import { useEffect, useRef, useState, type ReactNode } from "react";

interface StageProps {
  children: ReactNode;
  height: number;
  width: number;
}

/** A canvas of a fixed size, scaled to fit the browser. What is on it keeps its own size, so a page lays out as usual. */
export function Stage({ children, height, width }: StageProps) {
  const room = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setScale(entry.contentRect.width / width);
    });
    if (room.current) observer.observe(room.current);
    return () => observer.disconnect();
  }, [width]);

  return (
    <div
      className="relative"
      ref={room}
      style={{
        aspectRatio: `${width} / ${height}`,
        inlineSize: `min(100%, calc((100svh - 2rem) * ${width / height}))`,
      }}
    >
      <div className="absolute origin-top-left" style={{ height, scale, width }}>
        {children}
      </div>
    </div>
  );
}

interface FrameProps {
  children: ReactNode;
  className: string;
}

/** A browser window, with the address it shows. */
export function Window({ children, className, url }: FrameProps & { url: string }) {
  return (
    <div
      className={`flex flex-col overflow-hidden rounded-xl border bg-background shadow-xl ${className}`}
    >
      <div className="flex h-11 shrink-0 items-center gap-2 border-b px-4">
        <span aria-hidden="true" className="size-3 rounded-full border" />
        <span aria-hidden="true" className="size-3 rounded-full border" />
        <span aria-hidden="true" className="size-3 rounded-full border" />
        <span className="mx-auto text-sm text-muted-foreground">{url}</span>
      </div>
      {children}
    </div>
  );
}

/** A phone. */
export function Phone({ children, className }: FrameProps) {
  return (
    <div
      className={`overflow-hidden rounded-[3rem] border-[10px] border-(--shade-90) bg-background shadow-xl ${className}`}
    >
      {children}
    </div>
  );
}
