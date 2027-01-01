"use client";

import { Button } from "@astryxdesign/core/Button";
import { Link } from "@/components/Link";
import { useEffect, useState } from "react";
import { readBadge } from "@/game/badge";
import { LEVELS } from "@/game/levels";
import type { Pages } from "@/i18n/en";
import { fill } from "@/i18n/talk";
import { useText } from "@/i18n/TextProvider";
import type { Preview } from "@/lib/previews";
import { badgeOf, currentLevel, starsOf, useProgress } from "@/lib/progress";
import { BadgeCard } from "../badge/BadgeCard";
import { LanguagePicker } from "../LanguagePicker";
import { Passenger } from "../online/Passenger";
import { Dusk } from "./Dusk";
import styles from "./Landing.module.css";
import { Rides } from "./Rides";
import { TryOne } from "./TryOne";

const SAMPLE = readBadge("3332332")!;

/** The front door: choose how to play. */
export function Landing({ previews, hasOnline, faq }: { previews: Preview[]; hasOnline: boolean; faq: Pages["faq"] }) {
  const { t, inside, badgeLine } = useText();
  const progress = useProgress();
  const [playing, setPlaying] = useState(true);
  useEffect(() => setPlaying(!matchMedia("(prefers-reduced-motion: reduce)").matches), []);

  const badge = badgeOf(progress);
  const current = currentLevel(progress);
  const stars = LEVELS.reduce((sum, l) => sum + starsOf(l, progress), 0);
  const campaignLine =
    badge && badge.levels.length < LEVELS.length
      ? fill(t.newStage, { n: current.id, ride: inside(current) })
      : badge
        ? badgeLine(badge)
        : stars > 0
          ? fill(t.nextStage, { n: current.id, ride: inside(current) })
          : t.campaignLine;

  return (
    <main>
      <section className={styles.hero}>
        <header className={styles.bar}>
          <p className={styles.wordmark}>Window Seat</p>
          <nav aria-label={t.onThisPage}>
            <a href="#rides">{t.theRides}</a>
            <Link href="/how-to-play">{t.howToPlay}</Link>
            <a href="#questions">{t.questions}</a>
          </nav>
          <LanguagePicker path="/" />
        </header>
        <div className={styles.window}>
          <Dusk paused={!playing} />
          <div className={styles.glass} />
          <div className={styles.pitch}>
            <h1>{t.slogan}</h1>
            <p>{t.pitch}</p>
          </div>
          <button type="button" className={styles.pause} onClick={() => setPlaying(!playing)} aria-label={playing ? t.pauseView : t.playView}>
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
              <path d={playing ? "M5 3h3.500v14H5zM11.500 3H15v14h-3.500z" : "M5 3l12 7-12 7z"} fill="currentColor" />
            </svg>
          </button>
        </div>
        <nav className={styles.modes} aria-label={t.chooseHow}>
          <Link href="/campaign" className={`${styles.mode} ${styles.campaign}`}>
            <b>{stars > 0 && !badge ? t.continueCampaign : t.campaign}</b>
            <span>{campaignLine}</span>
          </Link>
          {hasOnline && (
            <Link href="/online" className={styles.mode}>
              <b>{t.playOnline}</b>
              <span>{t.onlineLine}</span>
            </Link>
          )}
          <Link href="/how-to-play#practice" className={styles.mode}>
            <b>{t.practice}</b>
            <span>{t.practiceLine}</span>
          </Link>
        </nav>
      </section>

      <section className={`${styles.section} ${styles.taste}`}>
        <div>
          <h2>{t.threeThings}</h2>
          <p>{t.threeThingsLine}</p>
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
            <h2>{t.sameWindow}</h2>
            <p>{t.sameWindowLine}</p>
            <Button size="lg" variant="primary" label={t.playWithFriends} href="/online" />
          </div>
        </section>
      )}

      <section className={`${styles.section} ${styles.reward}`}>
        <div>
          <h2>{badge ? t.badgeReady : t.keepTicket}</h2>
          <p>
            {badge ? t.badgeReadyLine : t.keepTicketLine}
          </p>
          <Button size="lg" variant="primary" label={badge ? t.seeBadge : t.goToCampaign} href={badge ? `/badge/${badge.code}` : "/campaign"} />
        </div>
        <BadgeCard badge={badge ?? SAMPLE} />
      </section>

      <section id="questions" className={`${styles.section} ${styles.questions}`}>
        <h2>{t.beforeYouBoard}</h2>
        <div>
          {faq.map(([question, answer], n) => (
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
