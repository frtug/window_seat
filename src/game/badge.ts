import { LEVELS } from "./levels.ts";
import type { Level } from "./types";

export interface Badge {
  code: string; // the stars of each stage in order, such as "3321233"
  levels: Level[]; // the stages it covers
  stars: number[];
  total: number;
}

/** The game had six stages before the ship came. Badges from that time stay valid. */
const FIRST_LEVELS = LEVELS.filter((level) => level.vehicle !== "ship");

/** The badge for these stars, or undefined unless every stage is cleared. The code is also its web address. */
export function readBadge(code: string): Badge | undefined {
  const levels = [LEVELS, FIRST_LEVELS].find((l) => l.length === code.length);
  if (!levels || !/^[1-3]+$/.test(code)) return undefined;
  const stars = [...code].map(Number);
  const total = stars.reduce((sum, n) => sum + n, 0);
  return { code, levels, stars, total };
}

/** Every badge these stars earn, the best one first. */
export const badgesFor = (starsOf: (level: Level) => number): Badge[] =>
  [LEVELS, FIRST_LEVELS].flatMap((levels) => readBadge(levels.map(starsOf).join("")) ?? []);
