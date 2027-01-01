"use client";

import { type ReactNode, useCallback, useEffect, useRef } from "react";
import type { Lane, Scene, Sighting, Vehicle } from "@/game/types";
import { Cabin } from "./Cabin";
import styles from "./View.module.css";

/** The view is always 500 units tall; everything is placed in these units, then scaled. */
const HEIGHT = 500;
const LANES: Record<Lane, { ground: number; spread: number; scale: number }> = {
  sky: { ground: 215, spread: 0, scale: 0.95 },
  mid: { ground: 338, spread: 12, scale: 1 },
  near: { ground: 432, spread: 18, scale: 1.12 },
};
/** How much each seat shakes: units up and down, and shakes per second. */
const SHAKE: Record<Vehicle, [size: number, speed: number]> = {
  bicycle: [2.5, 1.6],
  scooter: [1.6, 4],
  ship: [4, 0.3],
  bus: [2.2, 2.6],
  train: [1.4, 2],
  "bullet-train": [0.5, 3],
  airplane: [3, 0.35],
};

/** A length in units, as CSS. The browser scales it, so the first paint is right before any script runs. */
const units = (n: number) => `calc(${n} * 100cqh / ${HEIGHT})`;

interface Props {
  vehicle: Vehicle;
  scene: Scene;
  sightings: Sighting[];
  crossSeconds: number; // how long one item stays in view
  running: boolean;
  loopSeconds?: number; // set = start again after this long
  clock?: () => number; // seconds into the ride, for rides shared with others. It never pauses.
  onFrame?: (seconds: number) => void;
  label: string;
  children?: ReactNode;
}

export function View({ vehicle, scene, sightings, crossSeconds, running, loopSeconds, clock, onFrame, label, children }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const sprites = useRef<(HTMLImageElement | null)[]>([]);
  const time = useRef(0);
  const distance = useRef(0);
  const frame = useRef(onFrame);
  const shared = useRef(clock);

  useEffect(() => {
    frame.current = onFrame;
    shared.current = clock;
  });

  // Writes straight to the DOM: re-rendering React 60 times a second would stutter.
  const draw = useCallback(
    (step: number) => {
      const element = stage.current;
      if (!element?.clientHeight) return;
      // Read every frame, so turning the phone mid-ride works.
      const unit = element.clientHeight / HEIGHT;
      const width = element.clientWidth / unit;
      time.current += step;
      distance.current += ((width + 150) / crossSeconds) * step;

      const [size, speed] = SHAKE[vehicle];
      const shake = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : Math.sin(time.current * speed * Math.PI * 2) * size;
      element.style.transform = `translate3d(0, ${shake * unit}px, 0)`;

      scene.layers.forEach((layer, n) => {
        const target = layers.current[n];
        const shift = ((distance.current * layer.speed) % layer.width) * unit;
        if (target) target.style.transform = `translate3d(${-shift}px, 0, 0)`;
      });
      sightings.forEach(({ item, offset, startsAt }, n) => {
        const target = sprites.current[n];
        if (!target) return;
        const since = time.current - startsAt;
        const progress = (loopSeconds ? ((since % loopSeconds) + loopSeconds) % loopSeconds : since) / crossSeconds;
        const visible = progress > 0 && progress < 1;
        target.style.visibility = visible ? "visible" : "hidden";
        if (!visible) return;
        const lane = LANES[item.lane];
        // From one edge to the other, so every item is in view for the same time on any screen.
        const left = width - progress * (width + item.width * lane.scale);
        const top = lane.ground + offset * lane.spread - (item.height - item.baseline) * lane.scale;
        target.style.transform = `translate3d(${left * unit}px, ${top * unit}px, 0)`;
      });
    },
    [vehicle, scene, sightings, crossSeconds, loopSeconds],
  );

  useEffect(() => {
    if (!running) {
      // Standing still: draw once, and again when the size changes.
      const observer = new ResizeObserver(() => draw(0));
      if (stage.current) observer.observe(stage.current);
      return () => observer.disconnect();
    }
    let last = performance.now();
    let request = requestAnimationFrame(function next(now) {
      // The cap pauses the ride while the tab is hidden, so nobody misses items.
      draw(shared.current ? Math.max(0, shared.current() - time.current) : Math.min(0.05, Math.max(0, now - last) / 1000));
      last = now;
      request = requestAnimationFrame(next);
      frame.current?.(time.current);
    });
    return () => cancelAnimationFrame(request);
  }, [running, draw]);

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
            width: `calc(100% + ${layer.width} * 100cqh / ${HEIGHT})`,
            backgroundImage: `url(${JSON.stringify(layer.src)})`,
            backgroundSize: `${units(layer.width)} 100%`,
          }}
        />
      ) : null,
    );

  return (
    <div className={styles.window}>
      <div ref={stage} className={styles.stage} role="img" aria-label={label}>
        {renderLayers(false)}
        {sightings.map(({ item, variant }, n) => (
          <img
            key={item.id}
            ref={(element) => {
              sprites.current[n] = element;
            }}
            className={styles.sprite}
            src={variant.src}
            alt=""
            style={{ width: units(item.width * LANES[item.lane].scale), height: units(item.height * LANES[item.lane].scale) }}
          />
        ))}
        {renderLayers(true)}
      </div>
      <Cabin vehicle={vehicle} />
      {children && <div className={styles.over}>{children}</div>}
    </div>
  );
}
