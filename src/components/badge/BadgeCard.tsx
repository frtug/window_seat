"use client";

import type { Badge } from "@/game/badge";
import { useText } from "@/i18n/TextProvider";
import { VEHICLE_ART } from "@/lib/vehicle-art";
import { Stars } from "../Stars";
import styles from "./Badge.module.css";

/** A boarding pass with every ride on it. */
export function BadgeCard({ badge }: { badge: Badge }) {
  const { t, ride, badgeTitle, badgeLine } = useText();
  return (
    <figure className={styles.badge}>
      <div className={styles.top}>
        <span>Window Seat</span>
        <span>{t.boardingPass}</span>
      </div>
      <figcaption>
        <b>{badgeTitle(badge)}</b>
        <span>{badgeLine(badge)}</span>
      </figcaption>
      <ul>
        {badge.levels.map((level, n) => (
          <li key={level.id}>
            <img src={VEHICLE_ART[level.vehicle]} alt={ride(level)} />
            <Stars count={badge.stars[n] ?? 0} size={18} />
          </li>
        ))}
      </ul>
      <div className={styles.stub}>
        <span>{t.seat}</span>
        <i aria-hidden="true" />
      </div>
    </figure>
  );
}
