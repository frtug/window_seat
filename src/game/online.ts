// The rules of online play. The server and the browser both follow this timetable, counted from the start of the match.
import { LEVELS } from "./levels.ts";
import type { Level, Vehicle } from "./types";

export const MAX_PLAYERS = 5;
export const BOARDING_SECONDS = 9;
export const ANSWER_SECONDS = 7;
export const REVEAL_SECONDS = 3;
export const QUESTIONS = 8;

/** What a lobby code looks like. No letters or numbers that are easy to mix up. */
const CODE_LETTERS = "23456789abcdefghjkmnpqrstuvwxyz";
export const LOBBY_CODE = new RegExp(`^[${CODE_LETTERS}]{8}$`);
export const lobbyCode = (random: (max: number) => number) =>
  Array.from({ length: 8 }, () => CODE_LETTERS[random(CODE_LETTERS.length)]).join("");

/** The same rides as the campaign, but with the same number of questions on every vehicle. */
export function onlineLevel(vehicle: string): Level {
  const level = LEVELS.find((l) => l.vehicle === vehicle) ?? LEVELS[0];
  return { ...level, questionCount: QUESTIONS, realAnswers: [3, 5], colorSwaps: 2 };
}

export const randomVehicle = (): Vehicle => (LEVELS[Math.floor(Math.random() * LEVELS.length)] ?? LEVELS[0]).vehicle;

export type Phase =
  | { name: "boarding"; left: number }
  | { name: "ride"; time: number; left: number }
  | { name: "question"; index: number; left: number }
  | { name: "reveal"; index: number; left: number }
  | { name: "over" };

/** When a question opens, in seconds after the start of the match. */
export const questionOpens = (level: Level, index: number) =>
  BOARDING_SECONDS + level.rideSeconds + index * (ANSWER_SECONDS + REVEAL_SECONDS);

export function phaseAt(level: Level, seconds: number): Phase {
  if (seconds < BOARDING_SECONDS) return { name: "boarding", left: BOARDING_SECONDS - seconds };
  const time = seconds - BOARDING_SECONDS;
  if (time < level.rideSeconds) return { name: "ride", time, left: level.rideSeconds - time };
  const index = Math.floor((time - level.rideSeconds) / (ANSWER_SECONDS + REVEAL_SECONDS));
  if (index >= level.questionCount) return { name: "over" };
  const since = seconds - questionOpens(level, index);
  return since < ANSWER_SECONDS
    ? { name: "question", index, left: ANSWER_SECONDS - since }
    : { name: "reveal", index, left: ANSWER_SECONDS + REVEAL_SECONDS - since };
}

/** 100 for a right answer and up to 50 more for speed. A wrong one costs 50, so guessing does not pay. */
export const onlinePoints = (correct: boolean, ms: number) =>
  correct ? 100 + Math.round(50 * Math.max(0, 1 - ms / (ANSWER_SECONDS * 1000))) : -50;

export interface OnlinePlayer {
  seat: number;
  name: string;
  points: number;
  correct: number;
  ms: number; // time spent on all answers together
}

/** Most points first. When equal: more right answers, then less time. */
export const ranked = <P extends OnlinePlayer>(players: P[]): P[] =>
  [...players].sort((a, b) => b.points - a.points || b.correct - a.correct || a.ms - b.ms || a.seat - b.seat);

const MOODS = ["Sleepy", "Speedy", "Lucky", "Curious", "Jolly", "Brave", "Dreamy", "Sneaky", "Cheery", "Dizzy"];
const ANIMALS = ["Camel", "Duck", "Elephant", "Cow", "Kite", "Parrot", "Otter", "Panda", "Tiger", "Gecko", "Heron", "Yak"];

/** Names come from here, not from players, so nobody can show a rude one to strangers. */
export function randomNames(count: number): string[] {
  const any = (list: string[]) => list[Math.floor(Math.random() * list.length)] ?? "";
  const names = new Set<string>();
  while (names.size < count) names.add(`${any(MOODS)} ${any(ANIMALS)}`);
  return [...names];
}
