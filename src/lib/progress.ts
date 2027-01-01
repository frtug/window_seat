"use client";

import { useSyncExternalStore } from "react";
import { passMark, starsFor } from "@/game/engine";
import { type Badge, badgesFor } from "@/game/badge";
import { LEVELS } from "@/game/levels";
import type { Level, Score, Vehicle } from "@/game/types";

// Saved in this browser only. Swap read() and saveScore() for API calls to add accounts or a leaderboard.
const KEY = "window-seat:progress:v1";
const UNLOCK_ALL = process.env.NEXT_PUBLIC_UNLOCK_ALL === "1";

interface Best {
  points: number;
  correct: number; // the most right answers so far, not always from the ride with the most points
}
export type Progress = Partial<Record<Vehicle, Best>>;

const NOTHING: Progress = {};
const listeners = new Set<() => void>();
let savedText: string | null = null;
let progress = NOTHING;

function read(): Progress {
  let text: string | null = null;
  try {
    text = localStorage.getItem(KEY);
  } catch {
    return progress; // Storage can be blocked. The game still works until the page is closed.
  }
  if (text !== savedText) {
    savedText = text;
    try {
      const value: unknown = text ? JSON.parse(text) : NOTHING;
      progress = value && typeof value === "object" ? (value as Progress) : NOTHING;
    } catch {
      progress = NOTHING;
    }
  }
  return progress;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export const useProgress = () => useSyncExternalStore(subscribe, read, () => NOTHING);

/** Returns true when this is a new best score. */
export function saveScore(level: Level, score: Score): boolean {
  const before = read()[level.vehicle];
  const isBest = !before || score.points > before.points;
  progress = {
    ...read(),
    [level.vehicle]: {
      points: Math.max(score.points, before?.points ?? -Infinity),
      correct: Math.max(score.correct, before?.correct ?? 0),
    },
  };
  try {
    const text = JSON.stringify(progress);
    localStorage.setItem(KEY, text);
    savedText = text;
  } catch {
    // See read().
  }
  listeners.forEach((listener) => listener());
  return isBest;
}

/**
 * The first level is open. Every other one opens when the level before it is passed.
 * A level also stays open for everyone who played it, or a later one, before a new level was put in front of it.
 */
export function isOpen(level: Level, saved: Progress): boolean {
  const before = levelBefore(level);
  const playedOn = LEVELS.some((l) => l.id >= level.id && saved[l.vehicle]);
  return UNLOCK_ALL || !before || playedOn || (saved[before.vehicle]?.correct ?? 0) >= passMark(before);
}

export const starsOf = (level: Level, saved: Progress) => starsFor(level, saved[level.vehicle]?.correct ?? 0);

/** Every badge the player has, the best one first. */
export const badgesOf = (saved: Progress): Badge[] => badgesFor((level) => starsOf(level, saved));
export const badgeOf = (saved: Progress): Badge | undefined => badgesOf(saved)[0];

/** Where the player should go next: the first open stage they have not cleared, else the last one. */
export const currentLevel = (saved: Progress) =>
  LEVELS.find((level) => starsOf(level, saved) === 0) ?? LEVELS.at(-1) ?? LEVELS[0];

export const levelAfter = (level: Level) => LEVELS.find((l) => l.id === level.id + 1);
export const levelBefore = (level: Level) => LEVELS.find((l) => l.id === level.id - 1);
