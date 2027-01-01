"use client";

import { Button } from "@astryxdesign/core/Button";
import { useText } from "@/i18n/TextProvider";
import { setMuted, useMuted } from "@/lib/sound";
import styles from "./SoundButton.module.css";

/** Words on a big screen, a loudspeaker on a phone, where "Звук включён" would not fit. */
export function SoundButton() {
  const { t } = useText();
  const muted = useMuted();
  const label = muted ? t.soundOff : t.soundOn;
  return (
    <Button variant="secondary" label={label} aria-pressed={!muted} onClick={() => setMuted(!muted)}>
      <span className={styles.words}>{label}</span>
      <svg className={styles.icon} viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z" />
        <path d={muted ? "M16 9.500l5 5M21 9.500l-5 5" : "M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"} />
      </svg>
    </Button>
  );
}
