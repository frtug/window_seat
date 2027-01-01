"use client";

import { Button } from "@astryxdesign/core/Button";
import Link from "next/link";
import { useEffect, useState } from "react";
import { badgeLine, readBadge } from "@/game/badge";
import { LEVELS } from "@/game/levels";
import type { Preview } from "@/lib/previews";
import { badgeOf, currentLevel, starsOf, useProgress } from "@/lib/progress";
import { BadgeCard } from "../badge/BadgeCard";
import { View } from "../View";
import styles from "./Landing.module.css";

const SAMPLE = readBadge("3332332")!;

/** The front door: choose how to play. */
export function Landing({ preview, hasOnline }: { preview: Preview; hasOnline: boolean }) {
  const progress = useProgress();
  const [playing, setPlaying] = useState(false);
  useEffect(() => setPlaying(!matchMedia("(prefers-reduced-motion: reduce)").matches), []);

  const { level, scene, sightings } = preview;
  const badge = badgeOf(progress);
  const stars = LEVELS.reduce((sum, l) => sum + starsOf(l, progress), 0);

  return (
    <main>
      <section className={styles.hero}>
        <p className={styles.wordmark}>Window seat</p>
        <div className={styles.pitch}>
          <h1>Look out the window. Remember it.</h1>
          <p>A memory game in seven rides, each faster than the last.</p>
        </div>
        <div className={styles.window}>
          <View
            vehicle={level.vehicle}
            scene={scene}
            sightings={sightings}
            crossSeconds={level.crossSeconds * 2}
            loopSeconds={level.rideSeconds}
            running={playing}
            label={`The view from the ${level.name.toLowerCase()}: ${level.place}`}
          />
          <div className={styles.pause}>
            <Button variant="secondary" label={playing ? "Pause view" : "Play view"} onClick={() => setPlaying(!playing)} />
          </div>
        </div>
        <nav className={styles.modes} aria-label="Choose how to play">
          <Link href="/campaign" className={`${styles.mode} ${styles.campaign}`}>
            <b>{stars > 0 && !badge ? "Continue campaign" : "Campaign"}</b>
            <span>
              {badge && badge.levels.length < LEVELS.length
                ? `New: stage ${currentLevel(progress).id}, the ${currentLevel(progress).name.toLowerCase()}`
                : badge
                  ? badgeLine(badge)
                  : stars > 0
                    ? `Next is stage ${currentLevel(progress).id}, the ${currentLevel(progress).name.toLowerCase()}`
                    : "Seven stages, from a bicycle to an airplane"}
            </span>
          </Link>
          {hasOnline && (
            <Link href="/online" className={styles.mode}>
              <b>Play online</b>
              <span>A public match or your own private lobby</span>
            </Link>
          )}
          <Link href="/how-to-play#practice" className={styles.mode}>
            <b>Practice</b>
            <span>Three questions while the view stands still</span>
          </Link>
        </nav>
      </section>

      <section className={styles.paper}>
        <div className={styles.reward}>
          <div>
            <h2>{badge ? "Your badge is ready" : "Clear all seven, get the badge"}</h2>
            <p>
              {badge
                ? "Send it to someone who thinks they notice everything."
                : "It shows your stars from every ride, and it has its own link to send to friends."}
            </p>
            <Button size="lg" variant="primary" label={badge ? "See my badge" : "Go to the campaign"} href={badge ? `/badge/${badge.code}` : "/campaign"} />
          </div>
          <BadgeCard badge={badge ?? SAMPLE} />
        </div>
      </section>
    </main>
  );
}
