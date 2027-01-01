"use client";

import { Button } from "@astryxdesign/core/Button";
import { Link } from "@/components/Link";
import { useEffect, useState } from "react";
import { passMark } from "@/game/engine";
import type { Vehicle } from "@/game/types";
import { fill } from "@/i18n/talk";
import { useText } from "@/i18n/TextProvider";
import type { Preview } from "@/lib/previews";
import { badgeOf, currentLevel, isOpen, levelBefore, starsOf, useProgress } from "@/lib/progress";
import { VEHICLE_ART } from "@/lib/vehicle-art";
import { SoundButton } from "../SoundButton";
import { Stars } from "../Stars";
import { View } from "../View";
import styles from "./Dashboard.module.css";

/** The campaign: pick a stage, see your stars, play. */
export function Dashboard({ previews, hasOnline }: { previews: Preview[]; hasOnline: boolean }) {
  const { t, inside, place, stageRide, ride, view, badgeTitle, signed } = useText();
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
          <div><dt>{t.stars}</dt><dd>{stars}/{previews.length * 3}</dd></div>
          <div><dt>{t.points}</dt><dd>{signed(points)}</dd></div>
        </dl>
        <nav className={styles.links} aria-label={t.game}>
          {hasOnline ? <Link href="/online">{t.playOnline}</Link> : <Link href="/how-to-play">{t.howToPlay}</Link>}
          <SoundButton />
        </nav>
      </header>

      <main className={styles.main}>
        {badge && (
          <p className={styles.badge}>
            <span>
              {badge.levels.length === previews.length
                ? fill(t.badgeFull, { title: badgeTitle(badge) })
                : fill(t.badgeOld, { title: badgeTitle(badge), n: current.id, ride: inside(current) })}
            </span>
            <Button variant="primary" label={t.shareBadge} href={`/badge/${badge.code}`} />
          </p>
        )}
        <section className={styles.stage} aria-label={t.chosenStage}>
          <div className={styles.window}>
            <View
              key={level.vehicle}
              vehicle={level.vehicle}
              scene={scene}
              sightings={sightings}
              crossSeconds={level.crossSeconds}
              loopSeconds={level.rideSeconds}
              running={playing}
              label={view(level)}
            />
          </div>
          <div className={styles.panel}>
            <div>
              <h2>{stageRide(level)}</h2>
              <p>{place(level)}</p>
            </div>
            <Stars count={starsOf(level, progress)} size={44} />
            <dl className={styles.facts}>
              <div><dt>{t.speed}</dt><dd>{level.kmh} {t.kmh}</dd></div>
              <div><dt>{t.toSpot}</dt><dd>{level.itemCount}</dd></div>
              <div><dt>{t.bestScore}</dt><dd>{best ? signed(best.points) : t.none}</dd></div>
            </dl>
            <p>
              {open || !before
                ? fill(t.stageRules, { seconds: level.rideSeconds, pass: passMark(level), max: level.questionCount })
                : fill(t.stageIsLocked, { n: before.id })}
            </p>
            <div className={styles.actions}>
              {open ? (
                <Button size="lg" variant="primary" label={best ? t.playAgain : t.play} href={`/ride/${level.vehicle}`} />
              ) : (
                <Button size="lg" variant="primary" label={fill(t.goToStage, { n: current.id })} onClick={() => setChosen(undefined)} />
              )}
              <Button size="lg" variant="secondary" label={playing ? t.pauseView : t.playView} onClick={() => setPlaying(!playing)} />
            </div>
          </div>
        </section>

        <ol className={styles.route} aria-label={t.stages}>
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
                  <span className={styles.name}>{p.level.id}. {ride(p.level)}</span>
                  {unlocked ? (
                    <Stars count={starsOf(p.level, progress)} size={20} />
                  ) : (
                    <span className={styles.lock}>
                      <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
                        <path d="M6 9V6a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" strokeWidth="2.500" />
                        <rect x="3.500" y="9" width="13" height="9" rx="2" fill="currentColor" />
                      </svg>
                      {t.locked}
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
