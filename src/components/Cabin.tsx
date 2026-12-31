import type { Vehicle } from "@/game/types";
import styles from "./Cabin.module.css";

const INK = "#1b2130";

/** What you look through: glass and walls, or handlebars when there is no window. */
export function Cabin({ vehicle }: { vehicle: Vehicle }) {
  if (vehicle === "bicycle" || vehicle === "scooter") {
    return (
      <svg className={styles.handlebars} viewBox="0 0 400 90" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
        {vehicle === "bicycle" ? (
          <>
            <path d="M200 90V48M40 40Q90 26 140 44T200 50T260 44T360 40" fill="none" stroke="#cfd4dc" strokeWidth="11" strokeLinecap="round" />
            <path d="M22 45L82 31M318 31L378 45" stroke={INK} strokeWidth="20" strokeLinecap="round" />
            <circle cx="128" cy="30" r="15" fill="#c9241c" />
            <path d="M118 30h20" stroke={INK} strokeWidth="4" />
          </>
        ) : (
          <>
            <path d="M70 26L52 4M330 26L348 4" stroke={INK} strokeWidth="6" />
            <path d="M24 2h44v20H24ZM332 2h44v20h-44Z" fill="#8fd0ea" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
            <path d="M22 50H378" stroke={INK} strokeWidth="18" strokeLinecap="round" />
            <path d="M110 90Q112 28 160 26H240Q288 28 290 90Z" fill="#c9241c" />
            <circle cx="200" cy="64" r="26" fill="#fffdf7" stroke={INK} strokeWidth="6" />
            <path d="M200 64L214 50" stroke="#c9241c" strokeWidth="5" strokeLinecap="round" />
          </>
        )}
      </svg>
    );
  }
  return (
    <div className={`${styles.cabin} ${styles[vehicle]}`} aria-hidden="true">
      {/* CSS shows as many panes as fit. */}
      {[1, 2, 3].map((n) => (
        <div key={n} className={styles.cell}>
          <div className={styles.pane} />
        </div>
      ))}
    </div>
  );
}
