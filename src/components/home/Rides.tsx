"use client";

import { useEffect, useRef, useState } from "react";
import type { Vehicle } from "@/game/types";
import type { Preview } from "@/lib/previews";
import { View } from "../View";
import styles from "./Rides.module.css";

const LINES: Record<Vehicle, string> = {
  bicycle: "Palms, still water, and all the time in the world. Almost.",
  scooter: "Pink walls on one side. On the other, traffic that won't wait for you.",
  ship: "Long stretches of nothing. That's when things slip past.",
  bus: "The sea, the skyline, and a lamp post in front of the best part.",
  train: "Farms turn to ribbons. Pick something and hold on to it.",
  "bullet-train": "Mount Fuji stands still. Nothing else does.",
  airplane: "Two seconds each, from one wing to the other. Good luck.",
};

/** One window that changes its vehicle, its light and its speed as you scroll. */
export function Rides({ previews, playing }: { previews: Preview[]; playing: boolean }) {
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
        <h2>Seven seats. Each one is faster.</h2>
        <div className={styles.window}>
          <View
            key={level.vehicle}
            vehicle={level.vehicle}
            scene={scene}
            sightings={sightings}
            crossSeconds={level.crossSeconds}
            loopSeconds={level.rideSeconds}
            running={playing && near}
            label={`The view from the ${level.name.toLowerCase()}: ${level.place}`}
          />
        </div>
        <ol ref={list} className={styles.list}>
          {previews.map(({ level: ride }, n) => (
            <li key={ride.id} data-ride={n} data-active={n === active}>
              <h3>{ride.name}</h3>
              <p className={styles.place}>{ride.place}</p>
              <p className={styles.speed}>
                {ride.kmh} <span>km/h</span>
              </p>
              <p>{LINES[ride.vehicle]}</p>
              <p className={styles.facts}>
                {ride.itemCount} things pass, {ride.crossSeconds} seconds each
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
