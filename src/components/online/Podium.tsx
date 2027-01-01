"use client";

import { Button } from "@astryxdesign/core/Button";
import { type CSSProperties, useEffect, useRef } from "react";
import { callFor } from "@/game/bingo";
import { QUESTIONS, ranked } from "@/game/online";
import type { Level } from "@/game/types";
import { fill } from "@/i18n/talk";
import { useText } from "@/i18n/TextProvider";
import { saveMatch } from "@/lib/online-record";
import type { OnlineState } from "@/lib/online-server";
import { play } from "@/lib/sound";
import styles from "./Online.module.css";
import { Passenger } from "./Passenger";

export function Podium({ state, level, isFinal, onAgain }: { state: OnlineState; level: Level; isFinal: boolean; onAgain: () => void }) {
  const { t, bingo, signed } = useText();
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

  if (!isFinal) return <p className={styles.counting} role="status">{t.counting}</p>;
  return (
    <section className={styles.podium}>
      {/* The start time is the same for everyone, so all players see the same call. */}
      <div>
        <h1>{bingo({ level, call: callFor(state.startsAt ?? 0) })}</h1>
        <p className={styles.winner}>{won ? t.youWin : fill(t.winner, { name: winner?.name ?? "" })}</p>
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
              <b>{signed(player.points)}</b>
              <small>{fill(t.nRight, { n: player.correct, max: QUESTIONS })}</small>
            </div>
            <span>{player.seat === state.me ? t.you : player.name}</span>
          </li>
        ))}
      </ol>
      <div className={styles.actions}>
        <Button size="lg" variant="primary" label={t.playAgain} onClick={onAgain} />
        <Button size="lg" variant="secondary" label={t.backToStart} href="/" />
      </div>
    </section>
  );
}
