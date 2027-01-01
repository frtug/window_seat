import type { CSSProperties } from "react";
import styles from "./Dusk.module.css";

/** Furthest first. Seconds for one tile to pass: near things rush, far things hardly move. */
const LAYERS: [name: string, seconds: number][] = [
  ["clouds", 420],
  ["far", 300],
  ["near", 170],
  ["woods", 84],
  ["pines", 42],
  ["verge", 17],
];

/** The evening view on the front page. All the motion is CSS, so it starts before any script does. */
export function Dusk({ paused }: { paused?: boolean }) {
  return (
    <div className={styles.dusk} data-paused={paused} aria-hidden="true">
      <div className={styles.sun} />
      {LAYERS.map(([name, seconds]) => (
        <div
          key={name}
          className={styles.layer}
          style={{ backgroundImage: `url(/assets/dusk/${name}.svg)`, "--seconds": `${seconds}s` } as CSSProperties}
        />
      ))}
      <img className={styles.balloon} src="/assets/sprites/balloon-red.svg" alt="" />
    </div>
  );
}
