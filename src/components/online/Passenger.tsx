import styles from "./Passenger.module.css";

/** One player. The colour belongs to the seat, so it is the same on every screen. */
export function Passenger({ seat, className = "" }: { seat: number; className?: string }) {
  return (
    <svg viewBox="0 0 60 64" className={`${styles.passenger} ${className}`} data-seat={seat} aria-hidden="true">
      <path className={styles.body} d="M8 62C8 46 18 40 30 40S52 46 52 62Z" />
      <circle className={styles.body} cx="30" cy="24" r="20" />
      <circle className={styles.face} cx="30" cy="27" r="13" />
      <circle className={styles.eye} cx="25" cy="25" r="2.400" />
      <circle className={styles.eye} cx="35" cy="25" r="2.400" />
      <path className={styles.smile} d="M24 31q6 5 12 0" />
    </svg>
  );
}
