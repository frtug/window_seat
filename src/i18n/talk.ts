import type { Badge } from "../game/badge";
import type { Level, Question, Variant } from "../game/types";
import type { Win } from "../game/win";
import type { Ui } from "./en";
import { isRtl, type Lang, LANGUAGES } from "./languages.ts";

/** Puts values into a text: fill("Stage {n}", { n: 4 }) */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (all, key: string) => String(values[key] ?? all));

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** Everything the game can say in one language. Works on the server and in the browser. */
export function talk(lang: Lang, t: Ui) {
  const { tag } = LANGUAGES[lang];
  /** A name inside a sentence. German keeps the capital. */
  const inside = (text: string) => (lang === "de" ? text : text.charAt(0).toLocaleLowerCase(tag) + text.slice(1));
  const ride = ({ vehicle }: Level) => t.rides[vehicle][0]!;
  const place = ({ vehicle }: Level) => t.rides[vehicle][1]!;
  const bingo = ({ level, call }: Pick<Win, "level" | "call">) => t.bingos[level.vehicle][call]!;
  // Arabic runs from right to left, which would put the sign on the wrong side of the number.
  const mark = isRtl(lang) ? "\u200e" : "";
  return {
    t,
    lang,
    ride,
    place,
    bingo,
    line: ({ vehicle }: Level) => t.rides[vehicle][2]!,
    inside: (level: Level) => inside(ride(level)),
    thing: (variant: Variant) => inside(variant.label),
    stageRide: (level: Level) => fill(t.stageRide, { n: level.id, ride: ride(level) }),
    view: (level: Level) => fill(t.view, { ride: inside(ride(level)), place: place(level) }),
    /** -5 and 10 as "−5" and "10", or "+10" */
    signed: (n: number, plus = false) => (n < 0 ? `${mark}\u2212${-n}` : plus && n > 0 ? `${mark}+${n}` : String(n)),
    decimal: (n: number, digits = 1) =>
      new Intl.NumberFormat(tag, { numberingSystem: "latn", minimumFractionDigits: digits, maximumFractionDigits: 1 }).format(n),
    badgeTitle: ({ total, levels }: Badge) => {
      const most = levels.length * 3;
      return total === most ? t.badgePerfect : total >= most * 0.66 ? t.badgeSharp : t.badgeGood;
    },
    badgeLine: ({ total, levels }: Badge) => fill(t.badgeLine, { levels: levels.length, n: total, max: levels.length * 3 }),
    /** What really happened, after the player has answered. */
    explain: ({ item, passedAt, seenAs }: Question) => {
      if (passedAt !== undefined) return fill(t.passedAt, { time: clock(passedAt) });
      const seen = item.variants.find((v) => v.id === seenAs);
      return seen ? fill(t.itWas, { color: seen.id, thing: inside(seen.label) }) : t.neverPassed;
    },
  };
}

export type Talk = ReturnType<typeof talk>;
