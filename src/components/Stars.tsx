"use client";

import { fill } from "@/i18n/talk";
import { useText } from "@/i18n/TextProvider";
import styles from "./Stars.module.css";

export function Stars({ count, size = 24, landing = false }: { count: number; size?: number; landing?: boolean }) {
  const { t } = useText();
  return (
    <span className={`${styles.stars} ${landing ? styles.landing : ""}`} role="img" aria-label={fill(t.starsOf3, { n: count })}>
      {[1, 2, 3].map((n) => (
        <svg key={n} viewBox="0 0 24 24" width={size} height={size} className={n <= count ? styles.won : styles.empty} aria-hidden="true">
          <path d="M12 2.500l2.900 6.200 6.700.8-5 4.600 1.400 6.700L12 17.400l-6 3.400 1.400-6.700-5-4.600 6.700-.8Z" />
        </svg>
      ))}
    </span>
  );
}
