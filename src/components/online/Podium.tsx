"use client";

import { Button } from "@astryxdesign/core/Button";
import { type CSSProperties, useEffect, useRef } from "react";
import { bingoFor } from "@/game/bingo";
import { QUESTIONS, ranked } from "@/game/online";
import type { Vehicle } from "@/game/types";
import { saveMatch } from "@/lib/online-record";
import type { OnlineState } from "@/lib/online-server";
import { play } from "@/lib/sound";
import styles from "./Online.module.css";
import { Passenger } from "./Passenger";

export function Podium({ state, vehicle, isFinal, onAgain }: { state: OnlineState; vehicle: Vehicle; isFinal: boolean; onAgain: () => void }) {
  const players = ranked(state.players);
  const winner = players[0];
  const won = winner?.seat === state.me;
  const mine = players.find((p) => p.seat === state.me);
  const best = Math.max(1, winner?.points ?? 0);
  const saved = useRef(false);

  useEffect(() => {
    if (!isFinal || saved.current) return;
    saved.current = true;
    saveMatch(mine?.points ?? 0, won);
    play(won ? "clear" : "failed");
  }, [isFinal, mine, won]);

  if (!isFinal) return <p className={styles.counting} role="status">Counting the points</p>;
  return (
    <section className={styles.podium}>
      {/* The start time is the same for everyone, so all players see the same call. */}
      <div>
        <h1>{bingoFor(vehicle, state.startsAt ?? 0)}</h1>
        <p className={styles.winner}>{won ? "You win!" : `${winner?.name} wins`}</p>
      </div>
      <ol>
        {players.map((player, place) => (
          <li
            key={player.seat}
            data-winner={place === 0}
            style={{ "--share": Math.max(0, player.points) / best, "--order": players.length - place } as CSSProperties}
          >
            <Passenger seat={player.seat} />
            <div className={styles.step}>
              <b>{String(player.points).replace("-", "\u2212")}</b>
              <small>{player.correct} of {QUESTIONS} right</small>
            </div>
            <span>{player.seat === state.me ? "You" : player.name}</span>
          </li>
        ))}
      </ol>
      <div className={styles.actions}>
        <Button size="lg" variant="primary" label="Play again" onClick={onAgain} />
        <Button size="lg" variant="secondary" label="Back to the start" href="/" />
      </div>
    </section>
  );
}
