"use client";

import { useSyncExternalStore } from "react";

// Short tones made in the browser, so there are no sound files to load.
const KEY = "window-seat:muted";
const TUNES = {
  tick: [[440, 0]],
  right: [[660, 0], [990, 0.08]],
  wrong: [[220, 0], [165, 0.1]],
  clear: [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.36]],
  failed: [[330, 0], [262, 0.18]],
} satisfies Record<string, [hertz: number, at: number][]>;

let context: AudioContext | undefined;
let muted: boolean | undefined;
const listeners = new Set<() => void>();

export function isMuted() {
  if (muted === undefined) {
    try {
      muted = localStorage.getItem(KEY) === "1";
    } catch {
      muted = false;
    }
  }
  return muted;
}

/** The one sound output of the page. Browsers keep it silent until the player has clicked something. */
export function audio() {
  context ??= new AudioContext();
  void context.resume();
  return context;
}

export function onMuteChange(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function play(name: keyof typeof TUNES) {
  if (isMuted()) return;
  try {
    const context = audio();
    for (const [hertz, at] of TUNES[name]) {
      const start = context.currentTime + at;
      const tone = context.createOscillator();
      const volume = context.createGain();
      tone.type = "triangle";
      tone.frequency.value = hertz;
      volume.gain.setValueAtTime(0.16, start);
      volume.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
      tone.connect(volume).connect(context.destination);
      tone.start(start);
      tone.stop(start + 0.2);
    }
  } catch {
    // No sound on this device. The game does not need it.
  }
}

export function setMuted(value: boolean) {
  muted = value;
  try {
    localStorage.setItem(KEY, value ? "1" : "0");
  } catch {
    // The choice lasts until the page is closed.
  }
  listeners.forEach((listener) => listener());
}

export const useMuted = () =>
  useSyncExternalStore(onMuteChange, isMuted, () => false);
