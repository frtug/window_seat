"use client";

import Link from "next/link";
import { useState } from "react";
import type { Preview } from "@/app/page";
import { passMark } from "@/game/engine";
import { isOpen, levelBefore, useProgress } from "@/lib/progress";
import { View } from "../View";
import styles from "./RideList.module.css";

export function RideList({ previews }: { previews: Preview[] }) {
  return (
    <ol className={styles.list}>
      {previews.map((preview) => (
        <RideRow key={preview.level.id} {...preview} />
      ))}
    </ol>
  );
}

function RideRow({ level, scene, sightings }: Preview) {
  const progress = useProgress();
  const [looking, setLooking] = useState(false);
  const before = levelBefore(level);
  const open = isOpen(level, progress);
  const best = progress[level.vehicle];

  const status = best
    ? `Best score ${best.points}`
    : open || !before
      ? "Ready to ride"
      : `Opens with ${passMark(before)} of ${before.questionCount} on the ${before.name.toLowerCase()}`;

  return (
    <li
      className={styles.row}
      onPointerEnter={() => setLooking(true)}
      onPointerLeave={() => setLooking(false)}
      onFocus={() => setLooking(true)}
      onBlur={() => setLooking(false)}
    >
      <div>
        <h3>{open ? <Link href={`/ride/${level.vehicle}`}>{level.name}</Link> : level.name}</h3>
        <p>{level.place}</p>
      </div>
      <div className={styles.strip}>
        <View
          vehicle={level.vehicle}
          scene={scene}
          sightings={sightings}
          crossSeconds={level.crossSeconds * 1.5}
          loopSeconds={level.rideSeconds}
          running={looking}
          label={level.place}
        />
      </div>
      <div className={styles.facts}>
        <p className={styles.speed}>{level.kmh} km/h</p>
        <p>{level.crossSeconds} seconds to see each thing</p>
        <p className={styles.status}>{status}</p>
      </div>
    </li>
  );
}
