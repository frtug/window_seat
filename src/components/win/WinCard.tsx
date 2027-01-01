import type { Win } from "@/game/win";
import { VEHICLE_ART } from "@/lib/vehicle-art";
import badge from "../badge/Badge.module.css";
import { Stars } from "../Stars";
import styles from "./WinCard.module.css";

export function WinCard({ win: { level, bingo, correct, points, stars } }: { win: Win }) {
  return (
    <figure className={badge.badge}>
      <figcaption>
        <b>{bingo}</b>
        <span>Stage {level.id}: {level.name}, {level.place}</span>
      </figcaption>
      <img className={styles.ride} src={VEHICLE_ART[level.vehicle]} alt={level.name} />
      <div className={styles.score}>
        <Stars count={stars} size={44} />
        <span>{correct} of {level.questionCount} right, {points} points</span>
      </div>
    </figure>
  );
}
