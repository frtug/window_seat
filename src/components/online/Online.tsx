"use client";

import { Button } from "@astryxdesign/core/Button";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { Link } from "@/components/Link";
import { useEffect } from "react";
import { BOARDING_SECONDS } from "@/game/online";
import { fill } from "@/i18n/talk";
import { useText } from "@/i18n/TextProvider";
import { formatTime } from "@/lib/format-time";
import { useOnlineRecord } from "@/lib/online-record";
import { preload } from "@/lib/preload";
import { soundHorn, useRideSound } from "@/lib/ride-sound";
import ride from "../Ride.module.css";
import { HornButton } from "../HornButton";
import { LEAVING_VOLUME } from "../Ride";
import { LanguagePicker } from "../LanguagePicker";
import { SoundButton } from "../SoundButton";
import { View } from "../View";
import { Boarding } from "./Boarding";
import { Lobby } from "./Lobby";
import styles from "./Online.module.css";
import { OnlineQuiz } from "./OnlineQuiz";
import { Passenger } from "./Passenger";
import { Podium } from "./Podium";
import { useOnline } from "./use-online";

export function Online({ isOpen, lobby }: { isOpen: boolean; lobby?: string }) {
  const { t, ride: rideName, view } = useText();
  const { match, now, serverNow, joining, error, join, joinLobby, start, leave, answer } = useOnline();
  const record = useOnlineRecord();
  const { state, round, level, phase } = match ?? {};

  // Everyone leaves at the same time, so the pictures load while boarding.
  useEffect(() => {
    if (!round) return;
    const pictures = [...round.scene.layers, ...round.sightings.map((s) => s.variant), ...round.questions];
    preload(pictures.map((p) => p.src), () => {}).catch(console.error);
  }, [round]);

  const riding = phase?.name === "ride";
  const vehicle = level?.vehicle;
  useRideSound(vehicle, riding || phase?.name === "boarding");
  useEffect(() => {
    if (riding && vehicle) void soundHorn(vehicle, LEAVING_VOLUME);
  }, [riding, vehicle]);

  useEffect(() => {
    // The braces matter: new browsers return a promise here, which React would take for a clean-up function.
    window.scrollTo(0, 0);
  }, [phase?.name]);

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <Link href="/" className={styles.home}>Window Seat</Link>
        <div className={styles.tools}>
          {!state && <LanguagePicker path={lobby ? `/online/${lobby}` : "/online"} />}
          <SoundButton />
        </div>
      </header>

      {!state ? (
        <section className={styles.intro}>
          <div className={styles.crowd} aria-hidden="true">
            {[0, 1, 2, 3, 4].map((seat) => <Passenger key={seat} seat={seat} className={styles.idle} />)}
          </div>
          <h1>{lobby ? t.invited : t.rideWithOthers}</h1>
          <p>{t.onlineRules}</p>
          {record.played > 0 && (
            <p className={styles.record}>{fill(t.record, { ...record })}</p>
          )}
          {isOpen && lobby ? (
            <>
              <Button size="lg" variant="primary" label={joining ? t.joining : t.joinLobby} isDisabled={joining} onClick={() => joinLobby(lobby)} />
              <Link href="/online" className={styles.other}>{t.publicInstead}</Link>
            </>
          ) : isOpen ? (
            <div className={styles.ways}>
              <section>
                <h2>{t.publicMatch}</h2>
                <p>{t.publicLine}</p>
                <Button size="lg" variant="primary" label={t.joinQueue} isDisabled={joining} onClick={join} />
              </section>
              <section>
                <h2>{t.privateLobby}</h2>
                <p>{t.privateLine}</p>
                <Button size="lg" variant="secondary" label={t.createLobby} isDisabled={joining} onClick={() => joinLobby()} />
              </section>
            </div>
          ) : (
            <>
              <p><b>{t.notOpen}</b> {t.notOpenLine}</p>
              <Button size="lg" variant="primary" label={t.goToCampaign} href="/campaign" />
            </>
          )}
        </section>
      ) : !phase || !round || !level ? (
        state.startsAt ? <p className={styles.counting} role="status">{t.gettingOn}</p> : <Lobby state={state} now={now} onStart={start} onLeave={leave} />
      ) : phase.name === "boarding" ? (
        <Boarding level={level} players={state.players} left={phase.left} />
      ) : phase.name === "ride" ? (
        <section className={ride.ride} aria-label={fill(t.rideLabel, { ride: rideName(level) })}>
          <div className={ride.frame}>
            <View
              vehicle={level.vehicle}
              scene={round.scene}
              sightings={round.sightings}
              crossSeconds={level.crossSeconds}
              running
              clock={() => (serverNow() - (state.startsAt ?? 0)) / 1000 - BOARDING_SECONDS}
              label={view(level)}
            />
          </div>
          <div className={ride.line}>
            <span>{rideName(level)}</span>
            <ProgressBar label={t.rideProgress} isLabelHidden value={Math.floor(phase.time)} max={level.rideSeconds} />
            <span className={ride.clock}>{formatTime(phase.left)}</span>
            <HornButton vehicle={level.vehicle} />
          </div>
        </section>
      ) : phase.name === "over" ? (
        <Podium state={state} level={level} isFinal={state.truths.length >= round.questions.length} onAgain={() => (state.code ? joinLobby(state.code) : join())} />
      ) : (
        <OnlineQuiz phase={phase} questions={round.questions} state={state} onAnswer={answer} />
      )}
      {error && <p role="alert" className={styles.error}>{error}</p>}
    </main>
  );
}
