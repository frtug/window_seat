"use client";

import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import type { Item, Lane, Level, Scene, Sighting } from "@/game/types";
import { fill } from "@/i18n/talk";
import { useText } from "@/i18n/TextProvider";
import { formatTime } from "@/lib/format-time";
import { soundHorn, useRideSound } from "@/lib/ride-sound";
import { play } from "@/lib/sound";
import { HornButton } from "./HornButton";
import styles from "./Ride.module.css";
import { View } from "./View";

const COUNTDOWN_STEP_MS = 700;
/** The horn when the ride leaves is softer than one the player asks for. */
export const LEAVING_VOLUME = 0.55;

/** What stands outside before the ride starts: one item from each lane, part of the way across. */
function standingView(items: Item[], crossSeconds: number): Sighting[] {
  const spots: [Lane, number][] = [["sky", 0.24], ["mid", 0.8], ["near", 0.2]];
  return spots.flatMap(([lane, progress]) => {
    const item = items.find((i) => i.lane === lane);
    const variant = item?.variants[0];
    return item && variant ? [{ item, variant, offset: 0.5, startsAt: -progress * crossSeconds }] : [];
  });
}

interface Props {
  level: Level;
  scene: Scene;
  items: Item[];
  sightings?: Sighting[]; // set = the ride is starting
  onArrive: () => void;
  children?: ReactNode;
}

export function Ride({ level, scene, items, sightings, onArrive, children }: Props) {
  const { t, ride, view } = useText();
  const [count, setCount] = useState(3);
  const [seconds, setSeconds] = useState(0);
  const arrived = useRef(false);
  const standing = useMemo(() => standingView(items, level.crossSeconds), [items, level]);

  const leaving = sightings !== undefined;
  const moving = leaving && count === 0;

  useRideSound(level.vehicle, leaving);

  useEffect(() => {
    if (!leaving) return;
    if (count === 0) {
      void soundHorn(level.vehicle, LEAVING_VOLUME);
      return;
    }
    play("tick");
    const timer = setTimeout(() => setCount(count - 1), COUNTDOWN_STEP_MS);
    return () => clearTimeout(timer);
  }, [leaving, count, level.vehicle]);

  function onFrame(time: number) {
    setSeconds(Math.min(level.rideSeconds, Math.floor(time)));
    if (time < level.rideSeconds || arrived.current) return;
    arrived.current = true;
    onArrive();
  }

  return (
    <section className={styles.ride} aria-label={fill(t.rideLabel, { ride: ride(level) })}>
      <div className={styles.frame}>
        <View
          vehicle={level.vehicle}
          scene={scene}
          sightings={sightings ?? standing}
          crossSeconds={level.crossSeconds}
          running={moving}
          onFrame={onFrame}
          label={view(level)}
        >
          {children}
          {leaving && count > 0 && (
            <div key={count} className={styles.count} aria-live="assertive">
              {count}
            </div>
          )}
        </View>
      </div>
      <div className={styles.line}>
        <span>{!leaving ? t.waitingToLeave : moving ? t.onTheWay : t.getReady}</span>
        <ProgressBar label={t.rideProgress} isLabelHidden value={seconds} max={level.rideSeconds} />
        <span className={styles.clock}>{formatTime(level.rideSeconds - seconds)}</span>
        <HornButton vehicle={level.vehicle} />
      </div>
    </section>
  );
}
