"use client";

import type { Win } from "@/game/win";
import { fill } from "@/i18n/talk";
import { useText } from "@/i18n/TextProvider";
import { VEHICLE_ART } from "@/lib/vehicle-art";
import badge from "../badge/Badge.module.css";
import { Stars } from "../Stars";
import styles from "./WinCard.module.css";

export function WinCard({ win }: { win: Win }) {
  const { t, bingo, ride, place } = useText();
  const { level, correct, points, stars } = win;
  return (
    <figure className={badge.badge}>
      <div className={badge.top}>
        <span>Window Seat</span>
        <span>{fill(t.stage, { n: level.id })}</span>
      </div>
      <figcaption>
        <b>{bingo(win)}</b>
        <span>{ride(level)}, {place(level)}</span>
      </figcaption>
      <img className={styles.ride} src={VEHICLE_ART[level.vehicle]} alt={ride(level)} />
      <div className={`${badge.stub} ${styles.score}`}>
        <Stars count={stars} size={34} />
        <span>{fill(t.winLine, { n: correct, max: level.questionCount, points })}</span>
      </div>
    </figure>
  );
}
