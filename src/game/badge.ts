import { LEVELS } from "./levels.ts";

export interface Badge {
  code: string; // the stars of each stage in order, such as "332123"
  stars: number[];
  total: number;
  title: string;
}

/** The badge for these stars, or undefined unless every stage is cleared. The code is also its web address. */
export function readBadge(code: string): Badge | undefined {
  if (code.length !== LEVELS.length || !/^[1-3]+$/.test(code)) return undefined;
  const stars = [...code].map(Number);
  const total = stars.reduce((sum, n) => sum + n, 0);
  const most = LEVELS.length * 3;
  return { code, stars, total, title: total === most ? "Perfect memory" : total >= most * 0.66 ? "Sharp eye" : "Good eye" };
}
