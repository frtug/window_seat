"use client";

import { useEffect } from "react";
import type { Vehicle } from "@/game/types";
import { recordingsOf } from "./ride-recordings";
import { audio, isMuted, onMuteChange } from "./sound";

const FADE_SECONDS = 0.5;

/** The horn that sounds now, so a new one can cut it short. */
let last: GainNode | undefined;

/** Bell, horn or chime. The ride plays it softly when it leaves. */
export async function soundHorn(vehicle: Vehicle, volume = 1) {
  if (isMuted()) return;
  try {
    const context = audio();
    const { horn } = await recordingsOf(vehicle);
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = horn;
    gain.gain.value = volume;
    source.connect(gain).connect(context.destination);
    last?.gain.setTargetAtTime(0, context.currentTime, 0.03);
    last = gain;
    source.start();
  } catch {
    // No sound on this device. The game does not need it.
  }
}

/** Starts the background of a ride and returns what stops it. */
function startBackground(vehicle: Vehicle) {
  let stop: (() => void) | undefined;
  let stopped = false;

  void recordingsOf(vehicle)
    .then(({ bed }) => {
      if (stopped) return;
      const context = audio();
      const source = context.createBufferSource();
      const gain = context.createGain();
      const fadeTo = (volume: number) => gain.gain.setTargetAtTime(volume, context.currentTime, FADE_SECONDS);
      source.buffer = bed;
      source.loop = true;
      gain.gain.value = 0;
      source.connect(gain).connect(context.destination);
      source.start();
      // The ride stands still while the page is hidden, so its sound does too.
      const update = () => fadeTo(isMuted() || document.hidden ? 0 : 1);
      update();
      const forget = onMuteChange(update);
      document.addEventListener("visibilitychange", update);
      stop = () => {
        forget();
        document.removeEventListener("visibilitychange", update);
        fadeTo(0);
        source.stop(context.currentTime + FADE_SECONDS * 6);
      };
    })
    .catch(() => {
      // No sound on this device.
    });

  return () => {
    stopped = true;
    stop?.();
  };
}

/** The sound of a vehicle while `on`. It is made ready as soon as the vehicle is known. */
export function useRideSound(vehicle: Vehicle | undefined, on: boolean) {
  useEffect(() => {
    if (vehicle) recordingsOf(vehicle).catch(() => {});
  }, [vehicle]);
  useEffect(() => {
    if (vehicle && on) return startBackground(vehicle);
  }, [vehicle, on]);
}
