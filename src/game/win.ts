import { BINGOS, bingoFor } from "./bingo.ts";
import { passMark, starsFor } from "./engine.ts";
import { LEVELS } from "./levels.ts";
import type { Level } from "./types";

export interface Win {
  level: Level;
  correct: number;
  points: number;
  stars: number;
  bingo: string;
  path: string; // the address of the page that shows it
}

/** A cleared stage that can be shared. Everything on the page follows from the number of right answers. */
export function makeWin(level: Level, correct: number, turn: number): Win {
  const { right, wrong, perfect } = level.points;
  const missed = level.questionCount - correct;
  const call = turn % BINGOS[level.vehicle].length;
  return {
    level,
    correct,
    points: correct * right + missed * wrong + (missed === 0 ? perfect : 0),
    stars: starsFor(level, correct),
    bingo: bingoFor(level.vehicle, call),
    path: `/win/${level.vehicle}/${correct}-${call}`,
  };
}

/** Reads a win from its address, or undefined when the game cannot give that result. */
export function readWin(vehicle: string, code: string): Win | undefined {
  const level = LEVELS.find((l) => l.vehicle === vehicle);
  const [, correct, call] = /^(\d{1,2})-(\d)$/.exec(code) ?? [];
  if (!level || !correct || !call) return undefined;
  const win = makeWin(level, Number(correct), Number(call));
  // Only one address for each win: no "08-1" next to "8-1".
  if (win.correct < passMark(level) || win.correct > level.questionCount || win.path !== `/win/${vehicle}/${code}`) return undefined;
  return win;
}
