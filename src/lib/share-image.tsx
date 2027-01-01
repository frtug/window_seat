import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { LEVELS } from "@/game/levels";
import type { Level } from "@/game/types";
import { isLang } from "@/i18n/languages";
import { textIn } from "@/i18n/text";
import { VEHICLE_ART } from "./vehicle-art";

const size = { width: 1200, height: 630 };

// The image renderer does not read our CSS, so these repeat tokens.css.
const CABIN = "#0a1c18";
const IVORY = "#f6efdf";
const PICTURE = "#d4e9e8";
const AMBER = "#ffb13d";
const BRASS = "#c9a35c";
const STAR = "M12 2.500l2.900 6.200 6.700.8-5 4.600 1.400 6.700L12 17.400l-6 3.400 1.400-6.700-5-4.600 6.700-.8Z";

/** The text for a picture. The image renderer cannot shape Arabic and Hindi letters, so those pages share the English one. */
export const imageText = (lang: string) => textIn(isLang(lang) && lang !== "ar" && lang !== "hi" ? lang : "en");

/** The picture shown when a link to the game is shared in a chat or on social media. */
export async function shareImage(lang: string, title: string, line: string, { levels, stars }: { levels: Level[]; stars?: number[] } = { levels: LEVELS }) {
  // One ride stands large at the side, seven share a row.
  const single = levels.length === 1;
  const drawing = single ? { width: 320, height: 160 } : { width: 104, height: 64 };
  const gameLine = imageText(lang).pages.imageLine;
  // Chinese, Japanese and Korean letters are about twice as wide.
  const width = [...title].reduce((sum, letter) => sum + (letter > "\u2e80" ? 1.9 : 1), 0);
  const [display, body, cyrillic, more, dusk, ...vehicles] = await Promise.all([
    readFile(join(process.cwd(), "art/fonts/bricolage-grotesque-800.ttf")),
    readFile(join(process.cwd(), "art/fonts/instrument-sans-600.ttf")),
    readFile(join(process.cwd(), "art/fonts/noto-sans-cyrillic-800.woff")),
    readFile(join(process.cwd(), "art/fonts/instrument-sans-ext-600.woff")),
    readFile(join(process.cwd(), "art/dusk.svg")),
    ...levels.map((level) => readFile(join(process.cwd(), "public", VEHICLE_ART[level.vehicle]))),
  ]);
  const src = (svg: Buffer) => `data:image/svg+xml;base64,${svg.toString("base64")}`;
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", padding: 20, background: CABIN, color: IVORY, fontFamily: "Instrument Sans" }}>
      <div style={{ flex: 1, display: "flex", position: "relative", overflow: "hidden", borderRadius: 64, border: `3px solid ${BRASS}` }}>
        <img src={src(dusk)} width={1154} height={606} style={{ position: "absolute", top: -8, left: 0, width: 1154, height: 606 }} alt="" />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "46px 56px 38px" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontFamily: "Bricolage Grotesque", fontSize: Math.min(124, Math.round(1900 / width)), lineHeight: 0.95, letterSpacing: -4 }}>{title}</div>
            <div style={{ marginTop: 18, fontSize: 36 }}>{line}</div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
            {levels.map((level, n) => (
              <div key={level.id} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{ display: "flex", padding: single ? "18px 28px" : "12px 14px", borderRadius: single ? 36 : 24, background: PICTURE }}>
                  <img src={src(vehicles[n]!)} {...drawing} style={{ objectFit: "contain" }} alt="" />
                </div>
                {stars && !single && <Stars count={stars[n] ?? 0} size={34} />}
              </div>
            ))}
            {single && (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
                {stars && <Stars count={stars[0] ?? 0} size={72} />}
                <div style={{ marginTop: 14, fontSize: 32 }}>{gameLine}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Instrument Sans", data: Uint8Array.from(body).buffer, weight: 600, style: "normal" },
        { name: "Bricolage Grotesque", data: Uint8Array.from(display).buffer, weight: 800, style: "normal" },
        // Letters in none of these, such as Chinese, are fetched by the renderer.
        { name: "More Latin", data: Uint8Array.from(more).buffer, weight: 600, style: "normal" },
        { name: "Cyrillic", data: Uint8Array.from(cyrillic).buffer, weight: 800, style: "normal" },
      ],
    },
  );
}

function Stars({ count, size: side }: { count: number; size: number }) {
  return (
    <div style={{ display: "flex", marginTop: 10 }}>
      {[1, 2, 3].map((star) => (
        <svg key={star} width={side} height={side} viewBox="0 0 24 24">
          <path d={STAR} fill={star <= count ? AMBER : "none"} stroke={AMBER} strokeWidth="1.5" />
        </svg>
      ))}
    </div>
  );
}
