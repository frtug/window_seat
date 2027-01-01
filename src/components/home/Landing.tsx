"use client";

import { Button } from "@astryxdesign/core/Button";
import Link from "next/link";
import { useEffect, useState } from "react";
import { badgeLine, readBadge } from "@/game/badge";
import { LEVELS } from "@/game/levels";
import { FAQ } from "@/lib/faq";
import type { Preview } from "@/lib/previews";
import { badgeOf, currentLevel, starsOf, useProgress } from "@/lib/progress";
import { BadgeCard } from "../badge/BadgeCard";
import { Passenger } from "../online/Passenger";
import { Dusk } from "./Dusk";
import styles from "./Landing.module.css";
import { Rides } from "./Rides";
import { TryOne } from "./TryOne";

const SAMPLE = readBadge("3332332")!;

/** The front door: choose how to play. */
export function Landing({ previews, hasOnline }: { previews: Preview[]; hasOnline: boolean }) {
  const progress = useProgress();
  const [playing, setPlaying] = useState(true);
  useEffect(() => setPlaying(!matchMedia("(prefers-reduced-motion: reduce)").matches), []);

  const badge = badgeOf(progress);
  const current = currentLevel(progress);
  const stars = LEVELS.reduce((sum, l) => sum + starsOf(l, progress), 0);
  const campaignLine =
    badge && badge.levels.length < LEVELS.length
      ? `New: stage ${current.id}, the ${current.name.toLowerCase()}`
      : badge
        ? badgeLine(badge)
        : stars > 0
          ? `Next is stage ${current.id}, the ${current.name.toLowerCase()}`
          : "Seven stages, from a bicycle to an airplane";

  return (
    <main>
      <section className={styles.hero}>
        <header className={styles.bar}>
          <p className={styles.wordmark}>Window Seat</p>
          <nav aria-label="On this page">
            <a href="#rides">The rides</a>
            <Link href="/how-to-play">How to play</Link>
            <a href="#questions">Questions</a>
          </nav>
        </header>
        <div className={styles.window}>
          <Dusk paused={!playing} />
          <div className={styles.glass} />
          <div className={styles.pitch}>
            <h1>Look out the window. Remember it.</h1>
            <p>A free memory game in seven rides, each faster than the last.</p>
          </div>
          <button type="button" className={styles.pause} onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause view" : "Play view"}>
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
              <path d={playing ? "M5 3h3.500v14H5zM11.500 3H15v14h-3.500z" : "M5 3l12 7-12 7z"} fill="currentColor" />
            </svg>
          </button>
        </div>
        <nav className={styles.modes} aria-label="Choose how to play">
          <Link href="/campaign" className={`${styles.mode} ${styles.campaign}`}>
            <b>{stars > 0 && !badge ? "Continue campaign" : "Campaign"}</b>
            <span>{campaignLine}</span>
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

      <section className={`${styles.section} ${styles.taste}`}>
        <div>
          <h2>Three things are about to pass</h2>
          <p>Notice what they are, and what colour. Then we ask.</p>
        </div>
        <TryOne preview={previews.find((p) => p.level.vehicle === "train") ?? previews[0]!} />
      </section>

      <Rides previews={previews} playing={playing} />

      {hasOnline && (
        <section className={`${styles.section} ${styles.together}`}>
          <div className={styles.seats} aria-hidden="true">
            {[0, 1, 2, 3, 4].map((seat) => (
              <div key={seat}>
                <Passenger seat={seat} />
              </div>
            ))}
          </div>
          <div>
            <h2>Same window. Five different stories.</h2>
            <p>
              Two to five of you share one ride and answer the same questions. Join a public match, or open a private lobby
              and send the link.
            </p>
            <Button size="lg" variant="primary" label="Play with friends" href="/online" />
          </div>
        </section>
      )}

      <section className={`${styles.section} ${styles.reward}`}>
        <div>
          <h2>{badge ? "Your badge is ready" : "Clear all seven, keep the ticket"}</h2>
          <p>
            {badge
              ? "Send it to someone who thinks they notice everything."
              : "Your badge shows the stars from every ride, and it has its own link to send to friends."}
          </p>
          <Button size="lg" variant="primary" label={badge ? "See my badge" : "Go to the campaign"} href={badge ? `/badge/${badge.code}` : "/campaign"} />
        </div>
        <BadgeCard badge={badge ?? SAMPLE} />
      </section>

      <section id="questions" className={`${styles.section} ${styles.questions}`}>
        <h2>Before you board</h2>
        <div>
          {FAQ.map(({ question, answer }, n) => (
            <details key={question} open={n === 0}>
              <summary>
                <h3>{question}</h3>
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
