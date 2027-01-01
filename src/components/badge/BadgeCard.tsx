import { type Badge, badgeLine } from "@/game/badge";
import { VEHICLE_ART } from "@/lib/vehicle-art";
import { Stars } from "../Stars";
import styles from "./Badge.module.css";

/** A boarding pass with every ride on it. */
export function BadgeCard({ badge }: { badge: Badge }) {
  return (
    <figure className={styles.badge}>
      <div className={styles.top}>
        <span>Window Seat</span>
        <span>Boarding pass</span>
      </div>
      <figcaption>
        <b>{badge.title}</b>
        <span>{badgeLine(badge)}</span>
      </figcaption>
      <ul>
        {badge.levels.map((level, n) => (
          <li key={level.id}>
            <img src={VEHICLE_ART[level.vehicle]} alt={level.name} />
            <Stars count={badge.stars[n] ?? 0} size={18} />
          </li>
        ))}
      </ul>
      <div className={styles.stub}>
        <span>Seat 1A, by the window</span>
        <i aria-hidden="true" />
      </div>
    </figure>
  );
}
