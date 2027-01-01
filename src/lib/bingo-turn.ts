"use client";

const KEY = "window-seat:bingo-turn:v1";
let turn = 0;

/** Counts wins in this browser, so every win gets another bingo call. */
export function nextBingoTurn(): number {
  try {
    turn = Number(localStorage.getItem(KEY)) || turn;
    localStorage.setItem(KEY, String(turn + 1));
  } catch {
    // Without storage the count lasts until the page is closed.
  }
  return turn++;
}
