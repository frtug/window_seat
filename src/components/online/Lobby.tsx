"use client";

import { Button } from "@astryxdesign/core/Button";
import { useEffect, useRef } from "react";
import { MAX_PLAYERS } from "@/game/online";
import { formatTime } from "@/lib/format-time";
import type { OnlineState } from "@/lib/online-server";
import { play } from "@/lib/sound";
import { useShare } from "@/lib/use-share";
import styles from "./Online.module.css";
import { Passenger } from "./Passenger";

/** Shows the link to send. It starts with the current address, so it also works on a preview site. */
function PrivateSign({ code, players }: { code: string; players: number }) {
  const url = `${window.location.origin}/online/${code}`;
  const { canShare, share, copy, status } = useShare(url, "Ride with me in Window Seat. Same view, same questions, best memory wins.");
  return (
    <div className={styles.sign}>
      <h1>{players < 2 ? "Your private lobby" : `${players} players are here`}</h1>
      <p>Send this link to up to four friends</p>
      <input className={styles.link} readOnly value={url} aria-label="Link to this lobby" onFocus={(event) => event.target.select()} />
      <div className={styles.actions}>
        {canShare && <Button variant="primary" label="Share the link" onClick={share} />}
        <Button variant={canShare ? "secondary" : "primary"} label="Copy link" onClick={copy} />
      </div>
      <p role="status" className={styles.copied}>{status}</p>
    </div>
  );
}

/** The stop where players drop in, one by one, until the ride leaves. */
export function Lobby({ state, now, onStart, onLeave }: { state: OnlineState; now: number; onStart: () => void; onLeave: () => void }) {
  const { players, me, code, host } = state;
  const left = Math.max(0, Math.ceil((state.closesAt - now) / 1000));
  const before = useRef(0);
  useEffect(() => {
    if (players.length > before.current) play("right");
    before.current = players.length;
  }, [players.length]);

  return (
    <section className={styles.lobby}>
      {code ? (
        <PrivateSign code={code} players={players.length} />
      ) : (
        <div className={styles.sign}>
          <h1>{players.length < 2 ? "Waiting for players" : `${players.length} players are here`}</h1>
          <p className={styles.clock} role="timer">{formatTime(left)}</p>
          <p>{players.length < 2 ? "We need one more to leave" : "We leave when the time is up, or when all five seats are taken"}</p>
        </div>
      )}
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
              {code && player && seat === host && seat !== me && <b>Host</b>}
            </li>
          );
        })}
      </ol>
      <div className={styles.actions}>
        {code && host === me && (
          <Button size="lg" variant="primary" label="Start the ride" isDisabled={players.length < 2} onClick={onStart} />
        )}
        {code && host !== me && <p className={styles.waits}>{players.find((p) => p.seat === host)?.name} starts the ride</p>}
        <Button size="lg" variant="secondary" label={code ? "Leave the lobby" : "Leave the queue"} onClick={onLeave} />
      </div>
    </section>
  );
}
