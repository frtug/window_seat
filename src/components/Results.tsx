"use client";

import { Button } from "@astryxdesign/core/Button";
import { useEffect, useRef } from "react";
import { passMark, starsFor } from "@/game/engine";
import type { Level, Question, Score } from "@/game/types";
import { explain } from "@/lib/explain";
import { badgeOf, levelAfter, useProgress } from "@/lib/progress";
import styles from "./Results.module.css";
import { Stars } from "./Stars";

export interface Result extends Score {
  answers: boolean[];
  seconds: number;
  isBest: boolean;
}

interface Props {
  level: Level;
  questions: Question[];
  result: Result;
  onReplay: () => void;
}

export function Results({ level, questions, result, onReplay }: Props) {
  const title = useRef<HTMLHeadingElement>(null);
  const next = levelAfter(level);
  const stars = starsFor(level, result.correct);
  const cleared = stars > 0;
  const badge = badgeOf(useProgress());

  useEffect(() => title.current?.focus({ preventScroll: true }), []);

  return (
    <section className={styles.results}>
      <div className={styles.summary}>
        <Stars count={stars} size={72} landing />
        <h2 ref={title} tabIndex={-1}>
          {!cleared ? "Not cleared yet" : next ? `Stage ${level.id} cleared!` : "You cleared the last stage!"}
        </h2>
        <p className={styles.points}>{String(result.points).replace("-", "\u2212")} points</p>
        <p>
          {result.correct} of {questions.length} right in {result.seconds.toFixed(1)} seconds
          {result.isBest && ", your best so far"}.
          {!cleared && ` Get ${passMark(level)} to clear it.`}
          {cleared && stars < 3 && " Every answer right earns three stars."}
        </p>
        <div className={styles.actions}>
          {cleared && next && <Button size="lg" variant="primary" label={`Stage ${next.id}: ${next.name}`} href={`/ride/${next.vehicle}`} />}
          {cleared && badge && <Button size="lg" variant={next ? "secondary" : "primary"} label="Get my badge" href={`/badge/${badge.code}`} />}
          <Button size="lg" variant={cleared && (next || badge) ? "secondary" : "primary"} label="Ride again" onClick={onReplay} />
          <Button size="lg" variant="secondary" label="All stages" href="/campaign" />
        </div>
      </div>

      <ol className={styles.rows}>
        {questions.map((question, n) => {
          const right = result.answers[n] === question.passed;
          return (
            <li key={question.item.id} className={right ? styles.right : styles.wrong}>
              <img src={question.variant.src} alt="" />
              <div>
                <b>{question.variant.label}</b>
                <small>{right ? "Right" : "Wrong"}. {explain(question)}</small>
              </div>
              <span className={styles.said}>You said {result.answers[n] ? "yes" : "no"}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
