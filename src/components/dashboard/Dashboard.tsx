"use client";

import { Button } from "@astryxdesign/core/Button";
import Link from "next/link";
import { useEffect, useState } from "react";
import { passMark } from "@/game/engine";
import type { Vehicle } from "@/game/types";
import type { Preview } from "@/lib/previews";
import { badgeOf, currentLevel, isOpen, levelBefore, starsOf, useProgress } from "@/lib/progress";
import { VEHICLE_ART } from "@/lib/vehicle-art";
import { SoundButton } from "../SoundButton";
import { Stars } from "../Stars";
import { View } from "../View";
import styles from "./Dashboard.module.css";

/** The campaign: pick a stage, see your stars, play. */
export function Dashboard({ previews, hasOnline }: { previews: Preview[]; hasOnline: boolean }) {
  const progress = useProgress();
  const [chosen, setChosen] = useState<Vehicle>();
  const [playing, setPlaying] = useState(false);

  useEffect(() => setPlaying(!matchMedia("(prefers-reduced-motion: reduce)").matches), []);

  const current = currentLevel(progress);
  const { level, scene, sightings } = previews.find((p) => p.level.vehicle === (chosen ?? current.vehicle)) ?? previews[0]!;
  const open = isOpen(level, progress);
  const before = levelBefore(level);
  const best = progress[level.vehicle];
  const badge = badgeOf(progress);
  const stars = previews.reduce((sum, p) => sum + starsOf(p.level, progress), 0);
  const points = Object.values(progress).reduce((sum, saved) => sum + saved.points, 0);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1><Link href="/">Window Seat</Link></h1>
        <dl className={styles.totals}>
          <div><dt>Stars</dt><dd>{stars}/{previews.length * 3}</dd></div>
          <div><dt>Points</dt><dd>{points}</dd></div>
        </dl>
        <nav className={styles.links} aria-label="Game">
          {hasOnline ? <Link href="/online">Play online</Link> : <Link href="/how-to-play">How to play</Link>}
          <SoundButton />
        </nav>
      </header>

      <main className={styles.main}>
        {badge && (
          <p className={styles.badge}>
            <span>
              {badge.levels.length === previews.length
                ? `You cleared every stage. Your badge: ${badge.title}.`
                : `Your badge: ${badge.title}. Stage ${current.id}, the ${current.name.toLowerCase()}, is new. Clear it for the full one.`}
            </span>
            <Button variant="primary" label="Share my badge" href={`/badge/${badge.code}`} />
          </p>
        )}
        <section className={styles.stage} aria-label="Chosen stage">
          <div className={styles.window}>
            <View
              key={level.vehicle}
              vehicle={level.vehicle}
              scene={scene}
              sightings={sightings}
              crossSeconds={level.crossSeconds}
              loopSeconds={level.rideSeconds}
              running={playing}
              label={`The view from the ${level.name.toLowerCase()}: ${level.place}`}
            />
          </div>
          <div className={styles.panel}>
            <div>
              <h2>Stage {level.id}: {level.name}</h2>
              <p>{level.place}</p>
            </div>
            <Stars count={starsOf(level, progress)} size={44} />
            <dl className={styles.facts}>
              <div><dt>Speed</dt><dd>{level.kmh} km/h</dd></div>
              <div><dt>To spot</dt><dd>{level.itemCount}</dd></div>
              <div><dt>Best score</dt><dd>{best?.points ?? "None"}</dd></div>
            </dl>
            <p>
              {open || !before
                ? `Watch for ${level.rideSeconds} seconds, then say what passed. ${passMark(level)} of ${level.questionCount} right clears it.`
                : `Locked. Clear stage ${before.id} to open it.`}
            </p>
            <div className={styles.actions}>
              {open ? (
                <Button size="lg" variant="primary" label={best ? "Play again" : "Play"} href={`/ride/${level.vehicle}`} />
              ) : (
                <Button size="lg" variant="primary" label={`Go to stage ${current.id}`} onClick={() => setChosen(undefined)} />
              )}
              <Button size="lg" variant="secondary" label={playing ? "Pause view" : "Play view"} onClick={() => setPlaying(!playing)} />
            </div>
          </div>
        </section>

        <ol className={styles.route} aria-label="Stages">
          {previews.map((p) => {
            const unlocked = isOpen(p.level, progress);
            return (
              <li key={p.level.id}>
                <button
                  type="button"
                  className={`${styles.stop} ${unlocked ? "" : styles.locked}`}
                  aria-pressed={p.level === level}
                  onClick={() => setChosen(p.level.vehicle)}
                >
                  <img src={VEHICLE_ART[p.level.vehicle]} alt="" />
                  <span className={styles.name}>{p.level.id}. {p.level.name}</span>
                  {unlocked ? (
                    <Stars count={starsOf(p.level, progress)} size={20} />
                  ) : (
                    <span className={styles.lock}>
                      <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
                        <path d="M6 9V6a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" strokeWidth="2.500" />
                        <rect x="3.500" y="9" width="13" height="9" rx="2" fill="currentColor" />
                      </svg>
                      Locked
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
      </main>
    </div>
  );
}
