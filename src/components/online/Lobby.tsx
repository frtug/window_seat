"use client";

import { Button } from "@astryxdesign/core/Button";
import { useEffect, useRef } from "react";
import { MAX_PLAYERS } from "@/game/online";
import { pathIn } from "@/i18n/languages";
import { fill } from "@/i18n/talk";
import { useText } from "@/i18n/TextProvider";
import { formatTime } from "@/lib/format-time";
import type { OnlineState } from "@/lib/online-server";
import { play } from "@/lib/sound";
import { useShare } from "@/lib/use-share";
import styles from "./Online.module.css";
import { Passenger } from "./Passenger";

/** Shows the link to send. It starts with the current address, so it also works on a preview site. */
function PrivateSign({ code, players }: { code: string; players: number }) {
  const { t, lang } = useText();
  const url = `${window.location.origin}${pathIn(lang, `/online/${code}`)}`;
  const { canShare, share, copy, status } = useShare(url, t.inviteText);
  return (
    <div className={styles.sign}>
      <h1>{players < 2 ? t.yourLobby : fill(t.playersHere, { n: players })}</h1>
      <p>{t.sendLink}</p>
      <input className={styles.link} readOnly value={url} aria-label={t.lobbyLink} onFocus={(event) => event.target.select()} />
      <div className={styles.actions}>
        {canShare && <Button variant="primary" label={t.shareLink} onClick={share} />}
        <Button variant={canShare ? "secondary" : "primary"} label={t.copyLink} onClick={copy} />
      </div>
      <p role="status" className={styles.copied}>{status}</p>
    </div>
  );
}

/** The stop where players drop in, one by one, until the ride leaves. */
export function Lobby({ state, now, onStart, onLeave }: { state: OnlineState; now: number; onStart: () => void; onLeave: () => void }) {
  const { t } = useText();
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
          <h1>{players.length < 2 ? t.waitingPlayers : fill(t.playersHere, { n: players.length })}</h1>
          <p className={styles.clock} role="timer">{formatTime(left)}</p>
          <p>{players.length < 2 ? t.needOne : t.leaveWhen}</p>
        </div>
      )}
      <ol className={styles.stop} aria-live="polite" aria-label={t.players}>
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
              <span>{player ? player.name : t.freeSeat}</span>
              {seat === me && <b>{t.you}</b>}
              {code && player && seat === host && seat !== me && <b>{t.host}</b>}
            </li>
          );
        })}
      </ol>
      <div className={styles.actions}>
        {code && host === me && (
          <Button size="lg" variant="primary" label={t.startRide} isDisabled={players.length < 2} onClick={onStart} />
        )}
        {code && host !== me && <p className={styles.waits}>{fill(t.hostStarts, { name: players.find((p) => p.seat === host)?.name ?? "" })}</p>}
        <Button size="lg" variant="secondary" label={code ? t.leaveLobby : t.leaveQueue} onClick={onLeave} />
      </div>
    </section>
  );
}
