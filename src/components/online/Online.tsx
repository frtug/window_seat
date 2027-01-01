"use client";

import { Button } from "@astryxdesign/core/Button";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import Link from "next/link";
import { useEffect } from "react";
import { BOARDING_SECONDS } from "@/game/online";
import { formatTime } from "@/lib/format-time";
import { useOnlineRecord } from "@/lib/online-record";
import { preload } from "@/lib/preload";
import ride from "../Ride.module.css";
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
  const { match, now, serverNow, joining, error, join, joinLobby, start, leave, answer } = useOnline();
  const record = useOnlineRecord();
  const { state, round, level, phase } = match ?? {};

  // Everyone leaves at the same time, so the pictures load while boarding.
  useEffect(() => {
    if (!round) return;
    const pictures = [...round.scene.layers, ...round.sightings.map((s) => s.variant), ...round.questions];
    preload(pictures.map((p) => p.src), () => {}).catch(console.error);
  }, [round]);

  useEffect(() => {
    // The braces matter: new browsers return a promise here, which React would take for a clean-up function.
    window.scrollTo(0, 0);
  }, [phase?.name]);

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <Link href="/" className={styles.home}>Window Seat</Link>
        <SoundButton />
      </header>

      {!state ? (
        <section className={styles.intro}>
          <div className={styles.crowd} aria-hidden="true">
            {[0, 1, 2, 3, 4].map((seat) => <Passenger key={seat} seat={seat} className={styles.idle} />)}
          </div>
          <h1>{lobby ? "You're invited to a ride" : "Ride with others"}</h1>
          <p>Two to five players watch the same view. Then everyone gets the same questions at once. Right and fast wins.</p>
          {record.played > 0 && (
            <p className={styles.record}>
              {record.wins} {record.wins === 1 ? "win" : "wins"} in {record.played} {record.played === 1 ? "ride" : "rides"}, {record.points} points
            </p>
          )}
          {isOpen && lobby ? (
            <>
              <Button size="lg" variant="primary" label={joining ? "Joining" : "Join the lobby"} isDisabled={joining} onClick={() => joinLobby(lobby)} />
              <Link href="/online" className={styles.other}>Play a public match instead</Link>
            </>
          ) : isOpen ? (
            <div className={styles.ways}>
              <section>
                <h2>Public match</h2>
                <p>Ride with whoever is waiting. Leaves within a minute or so.</p>
                <Button size="lg" variant="primary" label="Join the queue" isDisabled={joining} onClick={join} />
              </section>
              <section>
                <h2>Private lobby</h2>
                <p>Only people with your link can join. You say when to go.</p>
                <Button size="lg" variant="secondary" label="Create a lobby" isDisabled={joining} onClick={() => joinLobby()} />
              </section>
            </div>
          ) : (
            <>
              <p><b>Online play isn&apos;t open yet.</b> The campaign is.</p>
              <Button size="lg" variant="primary" label="Go to the campaign" href="/campaign" />
            </>
          )}
        </section>
      ) : !phase || !round || !level ? (
        state.startsAt ? <p className={styles.counting} role="status">Getting on board</p> : <Lobby state={state} now={now} onStart={start} onLeave={leave} />
      ) : phase.name === "boarding" ? (
        <Boarding level={level} players={state.players} left={phase.left} />
      ) : phase.name === "ride" ? (
        <section className={ride.ride} aria-label={`${level.name} ride`}>
          <div className={ride.frame}>
            <View
              vehicle={level.vehicle}
              scene={round.scene}
              sightings={round.sightings}
              crossSeconds={level.crossSeconds}
              running
              clock={() => (serverNow() - (state.startsAt ?? 0)) / 1000 - BOARDING_SECONDS}
              label={`The view from the ${level.name.toLowerCase()}: ${level.place}`}
            />
          </div>
          <div className={ride.line}>
            <span>{level.name}</span>
            <ProgressBar label="Ride progress" isLabelHidden value={Math.floor(phase.time)} max={level.rideSeconds} />
            <span className={ride.clock}>{formatTime(phase.left)}</span>
          </div>
        </section>
      ) : phase.name === "over" ? (
        <Podium state={state} vehicle={level.vehicle} isFinal={state.truths.length >= round.questions.length} onAgain={() => (state.code ? joinLobby(state.code) : join())} />
      ) : (
        <OnlineQuiz phase={phase} questions={round.questions} state={state} onAnswer={answer} />
      )}
      {error && <p role="alert" className={styles.error}>{error}</p>}
    </main>
  );
}
