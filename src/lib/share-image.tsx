import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { LEVELS } from "@/game/levels";
import type { Level } from "@/game/types";
import { VEHICLE_ART } from "./vehicle-art";

const size = { width: 1200, height: 630 };

// The image renderer does not read our CSS, so these repeat tokens.css.
const YELLOW = "#fbbf16";
const INK = "#1b2130";
const PAPER = "#fffdf7";
const PICTURE = "#cfeaf2";
const STAR = "M12 2.500l2.900 6.200 6.700.8-5 4.600 1.400 6.700L12 17.400l-6 3.400 1.400-6.700-5-4.600 6.700-.8Z";

const font = (weight: 700 | 900) =>
  readFile(join(process.cwd(), `art/fonts/overpass-${weight}.ttf`));

/** The picture shown when a link to the game is shared in a chat or on social media. */
export async function shareImage(title: string, line: string, { levels, stars }: { levels: Level[]; stars?: number[] } = { levels: LEVELS }) {
  // One ride fills the picture, seven share a row.
  const [box, drawing] = levels.length === 1 ? [{ width: 380, height: 200 }, { width: 320, height: 160 }] : [{ width: 136, height: 116 }, { width: 112, height: 84 }];
  const [bold, black, ...art] = await Promise.all([
    font(700),
    font(900),
    ...levels.map((level) => readFile(join(process.cwd(), "public", VEHICLE_ART[level.vehicle]), "base64")),
  ]);
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", padding: 28, background: YELLOW, fontFamily: "Overpass" }}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "44px 52px", borderRadius: 40, background: INK, color: PAPER }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 100, fontWeight: 900, lineHeight: 1, letterSpacing: -3, color: YELLOW }}>{title}</div>
          <div style={{ marginTop: 16, fontSize: 36, fontWeight: 700 }}>{line}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          {levels.map((level, n) => (
            <div key={level.id} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ ...box, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 20, background: PICTURE }}>
                <img src={`data:image/svg+xml;base64,${art[n]}`} {...drawing} style={{ objectFit: "contain" }} alt="" />
              </div>
              {stars && (
                <div style={{ display: "flex", marginTop: 14 }}>
                  {[1, 2, 3].map((star) => (
                    <svg key={star} width="40" height="40" viewBox="0 0 24 24">
                      <path d={STAR} fill={star <= (stars[n] ?? 0) ? YELLOW : "none"} stroke={YELLOW} strokeWidth="1.8" />
                    </svg>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", fontSize: 32, fontWeight: 900 }}>{stars ? "Window seat, a memory game" : "Play free in your browser"}</div>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Overpass", data: Uint8Array.from(bold).buffer, weight: 700, style: "normal" },
        { name: "Overpass", data: Uint8Array.from(black).buffer, weight: 900, style: "normal" },
      ],
    },
  );
}
