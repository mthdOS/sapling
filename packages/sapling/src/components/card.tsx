import type { Site } from "../lib/site";
import { MethodShaded } from "./method";

/** The image's size in pixels. Apps crop a shared link's image to this shape. */
export const CARD_SIZE = { width: 1200, height: 630 };

/** Room for the text: the paper's 744 pixels less its margins. The right one is wider, so a full line stays clear of the ink. */
export const TEXT_WIDTH = 552;

const PAPER = { background: "#f5f5f5", title: "#343434", text: "#636363" };
const INK = { background: "#161616", logo: "#f5f5f5" };

export interface CardText {
  title: string;
  description: string;
  /** Left out on the first page, which stands for the whole site. */
  section?: string;
}

interface Props extends CardText, Pick<Site, "logo" | "name"> {
  /** In pixels. `lib/card.ts` picks the largest that fits. */
  titleSize: number;
  titleLines: number;
}

/** The title on its own, so it can be measured before the image is drawn. */
export function CardTitle({
  title,
  titleSize,
  titleLines,
}: Pick<Props, "title" | "titleSize" | "titleLines">) {
  return (
    <div
      style={{
        color: PAPER.title,
        fontFamily: "Compose Serif",
        fontSize: titleSize,
        letterSpacing: "-0.025em",
        lineClamp: titleLines,
        lineHeight: 1.08,
        overflowWrap: "anywhere",
        textWrap: "balance",
        width: TEXT_WIDTH,
      }}
    >
      {title}
    </div>
  );
}

/**
 * The image an app shows for a shared link: text on paper, the logo on ink. Apps show one image to everyone, so it
 * has both themes in it and suits a light or a dark chat.
 */
export function Card({ logo: Logo, name, section, description, titleLines, ...title }: Props) {
  return (
    <div style={{ display: "flex", ...CARD_SIZE, fontFamily: "Compose Sans" }}>
      <div
        style={{
          background: PAPER.background,
          color: PAPER.text,
          display: "flex",
          flexDirection: "column",
          padding: "64px 120px 68px 72px",
          width: 744,
        }}
      >
        <div style={{ alignItems: "baseline", display: "flex", gap: 22, whiteSpace: "nowrap" }}>
          <div
            style={{
              color: PAPER.title,
              fontFamily: "Compose Serif",
              fontSize: 36,
              letterSpacing: "-0.02em",
              lineHeight: 1.2,
            }}
          >
            {name}
          </div>
          <div style={{ flex: 1, fontSize: 26, overflow: "hidden", textOverflow: "ellipsis" }}>
            {section}
          </div>
        </div>
        <div style={{ flex: 1 }} />
        <CardTitle {...title} titleLines={titleLines} />
        <div
          style={{
            fontSize: 30,
            lineClamp: titleLines > 2 ? 2 : 4,
            lineHeight: 1.4,
            marginTop: 30,
            textWrap: "balance",
          }}
        >
          {description}
        </div>
      </div>
      <div
        style={{
          alignItems: "center",
          background: INK.background,
          color: INK.logo,
          display: "flex",
          flex: 1,
          justifyContent: "center",
        }}
      >
        {Logo ? <Logo size={256} /> : <MethodShaded height={212} />}
      </div>
    </div>
  );
}
