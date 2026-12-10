import type { ElementType } from "react";
import { sizeFor } from "@/lib/theme";

/** A note set as a poster: size and width come from its length, and each word rises in. */
export function NoteText({ text, as: Tag = "p", animate = true, id }: { text: string; as?: ElementType; animate?: boolean; id?: string }) {
  const s = sizeFor(text.length);
  const words = text.replace(/\s+/g, " ").trim().split(" ");
  return (
    <Tag
      id={id}
      className="font-extrabold"
      style={{
        fontSize: s.fontSize,
        lineHeight: s.lineHeight,
        maxWidth: s.maxWidth,
        letterSpacing: "-0.035em",
        fontVariationSettings: `"wdth" ${s.wdth}`,
      }}
    >
      {animate
        ? words.map((w, i) => (
            <span key={i}>
              <span className="w">
                <span style={{ animationDelay: `${Math.min(i * 28, 700)}ms` }}>{w}</span>
              </span>{" "}
            </span>
          ))
        : text}
    </Tag>
  );
}
