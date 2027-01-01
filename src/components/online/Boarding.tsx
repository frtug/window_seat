"use client";

import { type CSSProperties, useEffect } from "react";
import type { OnlinePlayer } from "@/game/online";
import type { Level, Vehicle } from "@/game/types";
import { fill } from "@/i18n/talk";
import { useText } from "@/i18n/TextProvider";
import { play } from "@/lib/sound";
import { VEHICLE_ART } from "@/lib/vehicle-art";
import styles from "./Boarding.module.css";
import { Passenger } from "./Passenger";

/** Where everyone sits, in percent of the drawing: the middle of each head, and how wide it is. */
const SEATS: Record<Vehicle, { width: number; spots: [x: number, y: number][] }> = {
  bicycle: { width: 34, spots: [[35, 0]] },
  scooter: { width: 34, spots: [[28, 12]] },
  ship: { width: 10, spots: [[24, 47], [37, 47], [50, 47], [63, 47], [75, 47]] },
  bus: { width: 13, spots: [[19, 23], [41, 23], [62, 23], [83, 23], [41, 59]] },
  train: { width: 9, spots: [[15.5, 37], [24, 37], [37.5, 37], [46, 37], [64, 37]] },
  "bullet-train": { width: 9.5, spots: [[15.5, 41], [31, 41], [45.5, 41], [58, 38], [68, 43]] },
  airplane: { width: 11, spots: [[63, 25], [48, 33], [37, 33], [26, 33], [76, 36]] },
};

/** A bicycle has one seat, so there everyone gets their own. */
const isShared = (vehicle: Vehicle) => vehicle !== "bicycle" && vehicle !== "scooter";

export function Boarding({ level, players, left }: { level: Level; players: OnlinePlayer[]; left: number }) {
  const { t, inside, place } = useText();
  const { width, spots } = SEATS[level.vehicle];
  const shared = isShared(level.vehicle);
  const vehicles = shared ? [players] : players.map((player) => [player]);

  useEffect(() => play("clear"), []);

  return (
    <section className={styles.boarding}>
      <div className={styles.call} role="status">
        <h1>{t.letsGo}</h1>
        <p>{fill(t.youGot, { ride: inside(level), place: place(level) })}</p>
      </div>
      <div className={styles.scene} data-shared={shared} data-vehicle={level.vehicle}>
        <div className={styles.group}>
          {vehicles.map((riders, v) => (
            <div key={v} className={styles.vehicle}>
              <img src={VEHICLE_ART[level.vehicle]} alt="" />
              {riders.map((player, n) => {
                const [x, y] = spots[n] ?? [50, 30];
                const order = shared ? n : v;
                return (
                  <div
                    key={player.seat}
                    className={styles.rider}
                    style={{ left: `${x}%`, top: `${y}%`, width: `${width}%`, "--order": order } as CSSProperties}
                  >
                    <div className={styles.hop}>
                      <Passenger seat={player.seat} />
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <div className={styles.road} />
      </div>
      <p className={styles.leaving}>{fill(t.leavingIn, { n: Math.ceil(left) })}</p>
    </section>
  );
}
