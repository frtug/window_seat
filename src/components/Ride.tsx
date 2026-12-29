"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import type { Item, Lane, Level, Scene, Sighting } from "@/game/types";
import { formatTime } from "@/lib/format-time";
import styles from "./Ride.module.css";

/** The window is always 500 units tall; everything is placed in these units, then scaled. */
const STAGE_HEIGHT = 500;
const OFFSCREEN = 130;
const COUNTDOWN_STEP_MS = 700;
const LANES: Record<Lane, { ground: number; spread: number; scale: number }> = {
  sky: { ground: 215, spread: 0, scale: 0.95 },
  mid: { ground: 338, spread: 12, scale: 1 },
  near: { ground: 432, spread: 18, scale: 1.12 },
};

type Placed = Pick<Sighting, "item" | "variant" | "offset">;

/** Position of a picture whose bottom centre stands at x. */
function transform({ item, offset }: Placed, x: number, unit: number) {
  const lane = LANES[item.lane];
  const left = x - (item.width * lane.scale) / 2;
  const top = lane.ground + offset * lane.spread - (item.height - item.baseline) * lane.scale;
  return `translate3d(${left * unit}px, ${top * unit}px, 0)`;
}

/** What stands outside before the ride starts: one item from each lane. */
function stationView(items: Item[]): (Placed & { at: number })[] {
  const spots: [Lane, number][] = [["sky", 0.84], ["mid", 0.1], ["near", 0.88]];
  return spots.flatMap(([lane, at]) => {
    const item = items.find((i) => i.lane === lane);
    const variant = item?.variants[0];
    return item && variant ? [{ item, variant, offset: 0.5, at }] : [];
  });
}

interface Props {
  level: Level;
  scene: Scene;
  previewItems: Item[];
  sightings?: Sighting[]; // set = the train is leaving
  onArrive: () => void;
  children?: ReactNode;
}

export function Ride({ level, scene, previewItems, sightings, onArrive, children }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const sprites = useRef<(HTMLImageElement | null)[]>([]);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const bar = useRef<HTMLDivElement>(null);
  const arrive = useRef(onArrive);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [count, setCount] = useState(3);
  const [secondsLeft, setSecondsLeft] = useState(level.rideSeconds);

  const leaving = sightings !== undefined;
  const moving = leaving && count === 0;
  const unit = size.height / STAGE_HEIGHT;

  useEffect(() => {
    arrive.current = onArrive;
  });

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const observer = new ResizeObserver(() =>
      setSize({ width: element.clientWidth, height: element.clientHeight }),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!leaving || count === 0) return;
    const timer = setTimeout(() => setCount(count - 1), COUNTDOWN_STEP_MS);
    return () => clearTimeout(timer);
  }, [leaving, count]);

  // The ride itself. It writes straight to the DOM: re-rendering React 60 times a second would stutter.
  useEffect(() => {
    if (!moving || !sightings) return;
    let time = 0;
    let distance = 0;
    let last = performance.now();
    let request = requestAnimationFrame(function frame(now) {
      // The cap pauses the ride while the tab is hidden, so nobody misses items.
      const step = Math.min(0.05, Math.max(0, now - last) / 1000);
      last = now;
      time += step;

      // Read every frame, so turning the phone mid-ride works.
      const unitNow = (stage.current?.clientHeight ?? 0) / STAGE_HEIGHT;
      const width = unitNow ? (stage.current?.clientWidth ?? 0) / unitNow : 0;
      const path = width + OFFSCREEN * 2;
      distance += (path / level.crossSeconds) * step;

      scene.layers.forEach((layer, n) => {
        const element = layers.current[n];
        const shift = ((distance * layer.speed) % layer.width) * unitNow;
        if (element) element.style.transform = `translate3d(${-shift}px, 0, 0)`;
      });
      sightings.forEach((sighting, n) => {
        const element = sprites.current[n];
        if (!element) return;
        const progress = (time - sighting.startsAt) / level.crossSeconds;
        const visible = progress > 0 && progress < 1;
        element.style.visibility = visible ? "visible" : "hidden";
        if (visible) element.style.transform = transform(sighting, width + OFFSCREEN - progress * path, unitNow);
      });
      if (bar.current) bar.current.style.width = `${Math.min(100, (time / level.rideSeconds) * 100)}%`;
      setSecondsLeft(Math.ceil(Math.max(0, level.rideSeconds - time)));

      if (time < level.rideSeconds) request = requestAnimationFrame(frame);
      else arrive.current();
    });
    return () => cancelAnimationFrame(request);
  }, [moving, sightings, level, scene]);

  const spriteSize = (item: Item) => {
    const scale = LANES[item.lane].scale * unit;
    return { width: item.width * scale, height: item.height * scale };
  };

  const renderLayers = (front: boolean) =>
    scene.layers.map((layer, n) =>
      layer.front === front ? (
        <div
          key={layer.src}
          ref={(element) => {
            layers.current[n] = element;
          }}
          className={styles.layer}
          style={{
            width: size.width + layer.width * unit,
            backgroundImage: `url(${JSON.stringify(layer.src)})`,
            backgroundSize: `${layer.width * unit}px 100%`,
          }}
        />
      ) : null,
    );

  return (
    <section className={styles.ride} aria-label="Train ride">
      <div className={styles.window}>
        <div ref={stage} className={styles.stage} role="img" aria-label="Countryside passing a train window">
          {renderLayers(false)}
          {leaving
            ? sightings.map((sighting, n) => (
                <img
                  key={sighting.item.id}
                  ref={(element) => {
                    sprites.current[n] = element;
                  }}
                  className={styles.sprite}
                  src={sighting.variant.src}
                  alt=""
                  style={{ ...spriteSize(sighting.item), visibility: "hidden" }}
                />
              ))
            : unit > 0 &&
              stationView(previewItems).map((placed) => (
                <img
                  key={placed.item.id}
                  className={styles.sprite}
                  src={placed.variant.src}
                  alt=""
                  style={{
                    ...spriteSize(placed.item),
                    transform: transform(placed, (size.width / unit) * placed.at, unit),
                  }}
                />
              ))}
          {renderLayers(true)}
        </div>
        <div className={styles.over}>
          {children}
          {leaving && count > 0 && (
            <div className={styles.count} aria-live="assertive">
              {count}
            </div>
          )}
        </div>
      </div>
      <div className={styles.line}>
        <span>{!leaving ? "At the station" : moving ? "On the way" : "Get ready"}</span>
        <div className={styles.rail}>
          <div ref={bar} className={styles.bar} />
        </div>
        <span className={styles.clock}>{formatTime(secondsLeft)}</span>
      </div>
    </section>
  );
}
