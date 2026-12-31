"use client";

import { Button } from "@astryxdesign/core/Button";
import { useEffect, useRef } from "react";
import { MAX_PLAYERS } from "@/game/online";
import { formatTime } from "@/lib/format-time";
import type { OnlineState } from "@/lib/online-server";
import { play } from "@/lib/sound";
import styles from "./Online.module.css";
import { Passenger } from "./Passenger";

/** The stop where players drop in, one by one, until the ride leaves. */
export function Lobby({ state, now, onLeave }: { state: OnlineState; now: number; onLeave: () => void }) {
  const { players, me } = state;
  const left = Math.max(0, Math.ceil((state.closesAt - now) / 1000));
  const before = useRef(0);
  useEffect(() => {
    if (players.length > before.current) play("right");
    before.current = players.length;
  }, [players.length]);

  return (
    <section className={styles.lobby}>
      <div className={styles.sign}>
        <h1>{players.length < 2 ? "Waiting for players" : `${players.length} players are here`}</h1>
        <p className={styles.clock} role="timer">{formatTime(left)}</p>
        <p>{players.length < 2 ? "We need one more to leave" : "We leave when the time is up, or when all five seats are taken"}</p>
      </div>
      <ol className={styles.stop} aria-live="polite" aria-label="Players">
        {Array.from({ length: MAX_PLAYERS }, (_, seat) => {
          const player = players.find((p) => p.seat === seat);
          return (
            <li key={seat}>
              {player ? (
                <div className={styles.arrives}>
                  <Passenger seat={seat} className={styles.idle} />
                </div>
              ) : (
                <div className={styles.free} />
              )}
              <span>{player ? player.name : "Free seat"}</span>
              {seat === me && <b>You</b>}
            </li>
          );
        })}
      </ol>
      <Button size="lg" variant="secondary" label="Leave the queue" onClick={onLeave} />
    </section>
  );
}
