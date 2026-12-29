"use client";

import { useEffect, useState } from "react";
import { createRound, newSeed, scoreRound } from "@/game/engine";
import type { Catalog, Level, Round } from "@/game/types";
import { loadBest, saveBest } from "@/lib/best-score";
import { preload } from "@/lib/preload";
import { Chart, type Result } from "./Chart";
import styles from "./Game.module.css";
import { Ride } from "./Ride";

type Phase =
  | { name: "ready"; error?: string }
  | { name: "loading"; percent: number }
  | { name: "ride"; round: Round }
  | { name: "chart"; round: Round; result?: Result };

export function Game({ catalog, level }: { catalog: Catalog; level: Level }) {
  const [phase, setPhase] = useState<Phase>({ name: "ready" });
  const [best, setBest] = useState<number | null>(null);

  useEffect(() => setBest(loadBest(level.id)), [level.id]);

  const scene = catalog.scenes.find((s) => s.id === level.scene);
  if (!scene) throw new Error(`The catalog has no scene called "${level.scene}"`);

  async function start() {
    setPhase({ name: "loading", percent: 0 });
    window.scrollTo(0, 0);
    try {
      const round = createRound(catalog, level, newSeed());
      const pictures = [...scene!.layers, ...[...round.sightings, ...round.questions].map((s) => s.variant)];
      await preload(
        pictures.map((p) => p.src),
        (done, total) => setPhase({ name: "loading", percent: Math.round((done / total) * 100) }),
      );
      setPhase({ name: "ride", round });
    } catch (error) {
      console.error(error);
      setPhase({ name: "ready", error: "Some pictures did not load. Check your connection and try again." });
    }
  }

  function finish(round: Round, answers: (boolean | undefined)[], seconds: number) {
    const score = scoreRound(round.questions, answers, level);
    const isBest = best === null || score.points > best;
    if (isBest) {
      setBest(score.points);
      saveBest(level.id, score.points);
    }
    setPhase({ name: "chart", round, result: { ...score, seconds, isBest } });
    window.scrollTo(0, 0);
  }

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h1>Window seat</h1>
        <p>
          Level {level.id}
          <br />
          {best === null ? "No best score yet" : `Best score ${best}`}
        </p>
      </header>

      {phase.name === "chart" ? (
        <Chart
          key={phase.round.seed}
          level={level}
          questions={phase.round.questions}
          result={phase.result}
          onSubmit={(answers, seconds) => finish(phase.round, answers, seconds)}
          onReplay={start}
        />
      ) : (
        <Ride
          key={phase.name === "ride" ? phase.round.seed : "station"}
          level={level}
          scene={scene}
          previewItems={catalog.items}
          sightings={phase.name === "ride" ? phase.round.sightings : undefined}
          onArrive={() => {
            if (phase.name !== "ride") return;
            setPhase({ name: "chart", round: phase.round });
            window.scrollTo(0, 0);
          }}
        >
          {phase.name !== "ride" && (
            <div className={styles.card}>
              <h2>Watch closely for {level.rideSeconds} seconds</h2>
              <p>
                {level.itemCount} things will pass your window. Remember what they are and what colour they are.
                Trees and poles don&apos;t count.
              </p>
              {phase.name === "ready" && phase.error && (
                <p role="alert" className={styles.error}>
                  {phase.error}
                </p>
              )}
              <button className="primary" onClick={start} disabled={phase.name === "loading"}>
                {phase.name === "loading" ? `Loading ${phase.percent}%` : phase.error ? "Try again" : "Start the ride"}
              </button>
            </div>
          )}
        </Ride>
      )}
    </main>
  );
}
