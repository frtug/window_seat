"use client";

import { Button } from "@astryxdesign/core/Button";
import { Link } from "@/components/Link";
import { useState } from "react";
import { createRound, newSeed, passMark, placeFor, scoreRound } from "@/game/engine";
import type { Catalog, Level, Round } from "@/game/types";
import { makeWin } from "@/game/win";
import { fill } from "@/i18n/talk";
import { useText } from "@/i18n/TextProvider";
import { nextBingoTurn } from "@/lib/bingo-turn";
import { preload } from "@/lib/preload";
import { isOpen, levelBefore, saveScore, starsOf, useProgress } from "@/lib/progress";
import { play } from "@/lib/sound";
import styles from "./Game.module.css";
import { Quiz } from "./Quiz";
import { type Result, Results } from "./Results";
import { Ride } from "./Ride";
import { SoundButton } from "./SoundButton";
import { Stars } from "./Stars";

type Phase =
  | { name: "ready"; error?: string }
  | { name: "loading"; percent: number }
  | { name: "ride"; round: Round }
  | { name: "quiz"; round: Round }
  | { name: "results"; round: Round; result: Result };

export function Game({ catalog, level }: { catalog: Catalog; level: Level }) {
  const { t, stageRide, place, signed } = useText();
  const [phase, setPhase] = useState<Phase>({ name: "ready" });
  const progress = useProgress();
  const best = progress[level.vehicle];
  const before = levelBefore(level);
  const { scene, items } = placeFor(catalog, level);

  async function start() {
    setPhase({ name: "loading", percent: 0 });
    window.scrollTo(0, 0);
    try {
      const round = createRound(catalog, level, newSeed());
      const pictures = [...scene.layers, ...[...round.sightings, ...round.questions].map((s) => s.variant)];
      await preload(
        pictures.map((p) => p.src),
        (done, total) => setPhase({ name: "loading", percent: Math.round((done / total) * 100) }),
      );
      setPhase({ name: "ride", round });
    } catch (error) {
      console.error(error);
      setPhase({ name: "ready", error: t.picturesFailed });
    }
  }

  function finish(round: Round, answers: boolean[], seconds: number) {
    const score = scoreRound(round.questions, answers, level);
    const isBest = saveScore(level, score);
    const win = score.correct >= passMark(level) ? makeWin(level, score.correct, nextBingoTurn()) : undefined;
    play(win ? "clear" : "failed");
    setPhase({ name: "results", round, result: { ...score, answers, seconds, isBest, win } });
    window.scrollTo(0, 0);
  }

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <Link href="/campaign" className={styles.home}>{t.allStages}</Link>
        <div>
          <h1>{stageRide(level)}</h1>
          <p>{place(level)}</p>
        </div>
        <div className={styles.status}>
          <span className={styles.best}>
            <Stars count={starsOf(level, progress)} size={20} />
            {best ? fill(t.best, { n: signed(best.points) }) : t.noScore}
          </span>
          <SoundButton />
        </div>
      </header>

      {phase.name === "quiz" ? (
        <Quiz
          level={level}
          questions={phase.round.questions}
          onDone={(answers, seconds) => finish(phase.round, answers, seconds)}
        />
      ) : phase.name === "results" ? (
        <Results level={level} questions={phase.round.questions} result={phase.result} onReplay={start} />
      ) : (
        <Ride
          key={phase.name === "ride" ? phase.round.seed : "waiting"}
          level={level}
          scene={scene}
          items={items}
          sightings={phase.name === "ride" ? phase.round.sightings : undefined}
          onArrive={() => {
            if (phase.name !== "ride") return;
            setPhase({ name: "quiz", round: phase.round });
            window.scrollTo(0, 0);
          }}
        >
          {phase.name !== "ride" &&
            (before && !isOpen(level, progress) ? (
              <div className={styles.card}>
                <h2>{t.stageLocked}</h2>
                <p>{fill(t.unlockBy, { pass: passMark(before), max: before.questionCount, n: before.id })}</p>
                <Button variant="primary" size="lg" label={fill(t.goToStage, { n: before.id })} href={`/ride/${before.vehicle}`} />
              </div>
            ) : (
              <div className={styles.card}>
                <h2>{fill(t.watchFor, { n: level.rideSeconds })}</h2>
                <p>{fill(t.rideRules, { items: level.itemCount, pass: passMark(level), max: level.questionCount })}</p>
                {phase.name === "ready" && phase.error && (
                  <p role="alert" className={styles.error}>{phase.error}</p>
                )}
                <Button
                  variant="primary"
                  size="lg"
                  onClick={start}
                  isDisabled={phase.name === "loading"}
                  label={phase.name === "loading" ? fill(t.loading, { n: phase.percent }) : phase.error ? t.tryAgain : t.startRide}
                />
              </div>
            ))}
        </Ride>
      )}
    </main>
  );
}
