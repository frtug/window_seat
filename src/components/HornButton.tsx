"use client";

import { Button } from "@astryxdesign/core/Button";
import { useEffect, useState } from "react";
import type { Vehicle } from "@/game/types";
import { useText } from "@/i18n/TextProvider";
import { soundHorn } from "@/lib/ride-sound";
import { useMuted } from "@/lib/sound";
import styles from "./HornButton.module.css";

const BELL = "M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15ZM10 21h4M12 3v2";
// An old horn with a rubber bulb, so nobody takes it for the sound switch
const HORN = "M8.200 13.200a3.200 3.200 0 1 1-1.400-3.900M7.900 11l4.600-1.700M11.700 7.200l7.600-4.900 3.300 9-8.900 1.400Z";

/** Plays the bell, horn or chime of the vehicle. The H key does the same. */
export function HornButton({ vehicle }: { vehicle: Vehicle }) {
  const { t } = useText();
  const muted = useMuted();
  const [presses, setPresses] = useState(0);
  const label = vehicle === "bicycle" ? t.ringBell : vehicle === "airplane" ? t.playChime : t.soundHorn;

  function press() {
    setPresses((n) => n + 1);
    void soundHorn(vehicle);
  }

  useEffect(() => {
    if (muted) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.code !== "KeyH" || event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
      setPresses((n) => n + 1);
      void soundHorn(vehicle);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [muted, vehicle]);

  return (
    <Button variant="secondary" label={label} isDisabled={muted} onClick={press} aria-keyshortcuts="h">
      <span className={styles.face}>
        <svg key={presses} className={presses ? styles.shake : undefined} viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={vehicle === "bicycle" || vehicle === "airplane" ? BELL : HORN} />
        </svg>
        <span className={styles.words}>{label}</span>
      </span>
    </Button>
  );
}
