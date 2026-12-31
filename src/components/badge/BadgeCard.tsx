import type { Badge } from "@/game/badge";
import { LEVELS } from "@/game/levels";
import { VEHICLE_ART } from "@/lib/vehicle-art";
import { Stars } from "../Stars";
import styles from "./Badge.module.css";

export function BadgeCard({ badge }: { badge: Badge }) {
  return (
    <figure className={styles.badge}>
      <figcaption>
        <b>{badge.title}</b>
        <span>All six stages cleared, {badge.total} of {LEVELS.length * 3} stars</span>
      </figcaption>
      <ul>
        {LEVELS.map((level, n) => (
          <li key={level.id}>
            <img src={VEHICLE_ART[level.vehicle]} alt={level.name} />
            <Stars count={badge.stars[n] ?? 0} size={18} />
          </li>
        ))}
      </ul>
      <p>Window seat</p>
    </figure>
  );
}
