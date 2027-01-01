"use client";

import { useEffect, useRef, useState } from "react";
import { fill } from "@/i18n/talk";
import { useText } from "@/i18n/TextProvider";
import type { Preview } from "@/lib/previews";
import { View } from "../View";
import styles from "./Rides.module.css";

/** One window that changes its vehicle, its light and its speed as you scroll. */
export function Rides({ previews, playing }: { previews: Preview[]; playing: boolean }) {
  const { t, ride: rideName, place, line, view, decimal } = useText();
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const section = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    // The ride whose text crosses a line a little below the middle of the screen.
    const reading = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset["ride"]));
      },
      { rootMargin: "-62% 0px -37% 0px" },
    );
    for (const item of list.current?.children ?? []) reading.observe(item);
    const visible = new IntersectionObserver(([entry]) => setNear(!!entry?.isIntersecting), { rootMargin: "300px" });
    if (section.current) visible.observe(section.current);
    return () => {
      reading.disconnect();
      visible.disconnect();
    };
  }, []);

  // Fetch the next view early, so it never opens on an empty window.
  useEffect(() => {
    if (!near) return;
    for (const layer of previews[active + 1]?.scene.layers ?? []) new Image().src = layer.src;
  }, [near, active, previews]);

  const { level, scene, sightings } = previews[active]!;
  return (
    <section ref={section} id="rides" className={styles.rides} data-vehicle={level.vehicle}>
      <div className={styles.inner}>
        <h2>{t.sevenSeats}</h2>
        <div className={styles.window}>
          <View
            key={level.vehicle}
            vehicle={level.vehicle}
            scene={scene}
            sightings={sightings}
            crossSeconds={level.crossSeconds}
            loopSeconds={level.rideSeconds}
            running={playing && near}
            label={view(level)}
          />
        </div>
        <ol ref={list} className={styles.list}>
          {previews.map(({ level: ride }, n) => (
            <li key={ride.id} data-ride={n} data-active={n === active}>
              <h3>{rideName(ride)}</h3>
              <p className={styles.place}>{place(ride)}</p>
              <p className={styles.speed}>
                {ride.kmh} <span>{t.kmh}</span>
              </p>
              <p>{line(ride)}</p>
              <p className={styles.facts}>
                {fill(t.rideFacts, { items: ride.itemCount, seconds: decimal(ride.crossSeconds, 0) })}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
