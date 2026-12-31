"use client";

import { useSyncExternalStore } from "react";

// Saved in this browser only, like the campaign progress.
const KEY = "window-seat:online:v1";

export interface OnlineRecord {
  played: number;
  wins: number;
  points: number;
}

const NOTHING: OnlineRecord = { played: 0, wins: 0, points: 0 };
const listeners = new Set<() => void>();
let savedText: string | null = null;
let record = NOTHING;

function read(): OnlineRecord {
  try {
    const text = localStorage.getItem(KEY);
    if (text !== savedText) {
      savedText = text;
      record = text ? { ...NOTHING, ...(JSON.parse(text) as Partial<OnlineRecord>) } : NOTHING;
    }
  } catch {
    // Storage is blocked or damaged. Keep what this page knows.
  }
  return record;
}

export function saveMatch(points: number, won: boolean) {
  const before = read();
  record = { played: before.played + 1, wins: before.wins + (won ? 1 : 0), points: before.points + Math.max(0, points) };
  try {
    savedText = JSON.stringify(record);
    localStorage.setItem(KEY, savedText);
  } catch {
    // See read().
  }
  listeners.forEach((listener) => listener());
}

export const useOnlineRecord = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    read,
    () => NOTHING,
  );
