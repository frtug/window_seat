"use client";

import { Button } from "@astryxdesign/core/Button";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { useEffect, useRef, useState } from "react";
import type { Preview } from "@/app/page";
import { View } from "../View";
import styles from "./HeroWindow.module.css";

/** The game's own window, running. Pick a seat to see how fast it is. */
export function HeroWindow({ previews }: { previews: Preview[] }) {
  const [vehicle, setVehicle] = useState<string>(previews[0]!.level.vehicle);
  const [changed, setChanged] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const { level, scene, sightings } = previews.find((p) => p.level.vehicle === vehicle) ?? previews[0]!;

  useEffect(() => {
    setPlaying(!matchMedia("(prefers-reduced-motion: reduce)").matches);
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry?.isIntersecting ?? true));
    if (root.current) observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={root} className={styles.hero}>
      <div key={vehicle} className={`${styles.window} ${changed ? styles.arriving : ""}`}>
        <View
          vehicle={level.vehicle}
          scene={scene}
          sightings={sightings}
          crossSeconds={level.crossSeconds}
          loopSeconds={level.rideSeconds}
          running={playing && onScreen}
          label={`The view from the ${level.name.toLowerCase()}: ${level.place}`}
        />
      </div>
      <div className={styles.sill}>
        <div className={styles.seats}>
          <SegmentedControl label="Choose a seat" value={vehicle} onChange={(value) => {
              setVehicle(value);
              setChanged(true);
            }}>
            {previews.map((p) => (
              <SegmentedControlItem key={p.level.vehicle} value={p.level.vehicle} label={p.level.name} />
            ))}
          </SegmentedControl>
        </div>
        <p aria-live="polite">
          {level.place}, {level.kmh} km/h
        </p>
        <Button variant="secondary" label={playing ? "Pause" : "Play"} onClick={() => setPlaying(!playing)} />
      </div>
    </div>
  );
}
