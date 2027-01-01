"use client";

import { Button } from "@astryxdesign/core/Button";
import { useEffect, useRef } from "react";
import { passMark, starsFor } from "@/game/engine";
import type { Level, Question, Score } from "@/game/types";
import type { Win } from "@/game/win";
import { pathIn } from "@/i18n/languages";
import { fill } from "@/i18n/talk";
import { useText } from "@/i18n/TextProvider";
import { badgeOf, levelAfter, useProgress } from "@/lib/progress";
import { SITE_URL } from "@/lib/site";
import { useShare } from "@/lib/use-share";
import styles from "./Results.module.css";
import { Stars } from "./Stars";

export interface Result extends Score {
  answers: boolean[];
  seconds: number;
  isBest: boolean;
  win?: Win; // set when the stage is cleared
}

interface Props {
  level: Level;
  questions: Question[];
  result: Result;
  onReplay: () => void;
}

export function Results({ level, questions, result, onReplay }: Props) {
  const { t, lang, inside, stageRide, bingo, explain, signed, decimal } = useText();
  const title = useRef<HTMLHeadingElement>(null);
  const next = levelAfter(level);
  const stars = starsFor(level, result.correct);
  const cleared = stars > 0;
  const badge = badgeOf(useProgress());

  const share = useShare(
    `${SITE_URL}${pathIn(lang, result.win?.path ?? "/")}`,
    fill(t.shareWinText, { bingo: result.win ? bingo(result.win) : "", n: result.correct, max: questions.length, ride: inside(level) }),
  );

  useEffect(() => title.current?.focus({ preventScroll: true }), []);

  return (
    <section className={styles.results}>
      <div className={styles.summary}>
        <Stars count={stars} size={72} landing />
        <h2 ref={title} tabIndex={-1}>
          {result.win ? bingo(result.win) : t.notCleared}
        </h2>
        {cleared && <p className={styles.cleared}>{next ? fill(t.stageCleared, { n: level.id }) : t.lastCleared}</p>}
        <p className={styles.points}>{fill(t.nPoints, { n: signed(result.points) })}</p>
        <p>
          {fill(result.isBest ? t.resultBest : t.resultLine, { n: result.correct, max: questions.length, seconds: decimal(result.seconds) })}
          {!cleared && ` ${fill(t.needToClear, { n: passMark(level) })}`}
          {cleared && stars < 3 && ` ${t.threeStars}`}
        </p>
        <div className={styles.actions}>
          {cleared && next && <Button size="lg" variant="primary" label={stageRide(next)} href={`/ride/${next.vehicle}`} />}
          {cleared && badge && <Button size="lg" variant={next ? "secondary" : "primary"} label={t.getBadge} href={`/badge/${badge.code}`} />}
          {result.win && <Button size="lg" variant="secondary" label={t.shareWin} onClick={share.share} />}
          <Button size="lg" variant={cleared && (next || badge) ? "secondary" : "primary"} label={t.rideAgain} onClick={onReplay} />
          <Button size="lg" variant="secondary" label={t.allStages} href="/campaign" />
        </div>
        <p role="status">{share.status}</p>
      </div>

      <ol className={styles.rows}>
        {questions.map((question, n) => {
          const right = result.answers[n] === question.passed;
          return (
            <li key={question.item.id} className={right ? styles.right : styles.wrong}>
              <img src={question.variant.src} alt="" />
              <div>
                <b>{question.variant.label}</b>
                <small>{fill(t.verdict, { verdict: right ? t.right : t.wrong, fact: explain(question) })}</small>
              </div>
              <span className={styles.said}>{result.answers[n] ? t.youSaidYes : t.youSaidNo}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
