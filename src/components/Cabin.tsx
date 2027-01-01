import type { Vehicle } from "@/game/types";
import styles from "./Cabin.module.css";

/** What you look through: glass and walls, or handlebars when there is no window. */
export function Cabin({ vehicle }: { vehicle: Vehicle }) {
  if (vehicle === "bicycle" || vehicle === "scooter") {
    return (
      <svg className={styles.handlebars} viewBox="0 0 400 90" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
        <defs>
          <linearGradient id="chrome" x2="0" y2="1"><stop stopColor="#f2f5f4" /><stop offset=".5" stopColor="#a9b5b6" /><stop offset="1" stopColor="#64716f" /></linearGradient>
          <linearGradient id="grip" x2="0" y2="1"><stop stopColor="#5b4636" /><stop offset="1" stopColor="#2b1f18" /></linearGradient>
          <linearGradient id="body" x2="0" y2="1"><stop stopColor="#3e8a72" /><stop offset="1" stopColor="#1c4c40" /></linearGradient>
        </defs>
        {vehicle === "bicycle" ? (
          <>
            <path d="M194 90V48H206V90Z" fill="url(#chrome)" />
            <path d="M40 40Q90 26 140 44T200 50T260 44T360 40.100" fill="none" stroke="url(#chrome)" strokeWidth="9" strokeLinecap="round" />
            <path d="M22 45L82 31M318 31L378 45" stroke="url(#grip)" strokeWidth="17" strokeLinecap="round" />
            <path d="M113 35a15 15 0 0 1 30 0Z" fill="url(#chrome)" />
            <path d="M110 35h36v4h-36Z" fill="#3b4645" />
          </>
        ) : (
          <>
            <path d="M70 28L50 8M330 28L350 8" stroke="#3b4645" strokeWidth="5" />
            <rect x="20" y="0" width="48" height="24" rx="12" fill="#22302d" />
            <rect x="332" y="0" width="48" height="24" rx="12" fill="#22302d" />
            <rect x="25" y="4" width="38" height="16" rx="8" fill="#b9dde2" />
            <rect x="337" y="4" width="38" height="16" rx="8" fill="#b9dde2" />
            <path d="M22 50H378.100V50.100" stroke="url(#grip)" strokeWidth="16" strokeLinecap="round" />
            <path d="M106 90Q108 28 158 26H242Q292 28 294 90Z" fill="url(#body)" />
            <circle cx="200" cy="64" r="26" fill="#0f1f1b" />
            <circle cx="200" cy="64" r="21" fill="#f6efdf" />
            <path d="M200 64L214 51" stroke="#d9562f" strokeWidth="4" strokeLinecap="round" />
            <circle cx="200" cy="64" r="4" fill="#0f1f1b" />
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
