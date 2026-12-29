"use client";

import { useEffect, useRef, useState } from "react";
import type { Level, Question, Score } from "@/game/types";
import { formatTime } from "@/lib/format-time";
import styles from "./Chart.module.css";

export interface Result extends Score {
  seconds: number;
  isBest: boolean;
}

interface Props {
  level: Level;
  questions: Question[];
  result?: Result; // set = answers are checked
  onSubmit: (answers: (boolean | undefined)[], seconds: number) => void;
  onReplay: () => void;
}

const signed = (n: number) => String(n).replace("-", "\u2212");

function explain(question: Question) {
  if (question.passedAt !== undefined) return `It passed at ${formatTime(question.passedAt)}`;
  return question.seenAs ? `It was ${question.seenAs}` : "It never passed";
}

export function Chart({ level, questions, result, onSubmit, onReplay }: Props) {
  const [answers, setAnswers] = useState<(boolean | undefined)[]>(() => questions.map(() => undefined));
  const startedAt = useRef(0);
  const title = useRef<HTMLHeadingElement>(null);
  const answered = answers.filter((a) => a !== undefined).length;
  const checked = result !== undefined;

  useEffect(() => {
    startedAt.current = performance.now();
  }, []);
  useEffect(() => title.current?.focus({ preventScroll: true }), [checked]);

  const answer = (index: number, value: boolean) =>
    setAnswers((current) => current.map((a, n) => (n === index ? value : a)));

  return (
    <section className={styles.chart}>
      <h2 ref={title} tabIndex={-1}>
        {!result
          ? "Did it pass your window?"
          : result.perfect
            ? "Perfect ride!"
            : `You got ${result.correct} of ${questions.length} right`}
      </h2>

      {result ? (
        <div className={styles.result}>
          <div className={styles.points}>{signed(result.points)}</div>
          <div>
            points{result.isBest && ", your best so far"}
            <br />
            Chart finished in {result.seconds.toFixed(1)} seconds
          </div>
        </div>
      ) : (
        <p>
          Some of these are fakes, and some only changed colour. Right is +{level.points.right}, wrong is{" "}
          {signed(level.points.wrong)}, and all {questions.length} right adds {level.points.perfect}.
        </p>
      )}

      <ol className={styles.rows}>
        {questions.map((question, n) => {
          const { item, variant } = question;
          const right = answers[n] === question.passed;
          return (
            <li key={item.id} className={checked ? (right ? styles.right : styles.wrong) : undefined}>
              <img src={variant.src} alt="" />
              <div>
                <b>{variant.label}</b>
                {checked && (
                  <small>
                    {right ? "Right" : "Wrong"}. {explain(question)}
                  </small>
                )}
              </div>
              <div className={styles.pick} role="group" aria-label={variant.label}>
                {[true, false]
                  .filter((value) => !checked || answers[n] === value)
                  .map((value) => (
                    <button
                      key={String(value)}
                      aria-pressed={answers[n] === value}
                      disabled={checked}
                      onClick={() => answer(n, value)}
                    >
                      {value ? "Yes" : "No"}
                    </button>
                  ))}
              </div>
            </li>
          );
        })}
      </ol>

      <div className={styles.foot}>
        <span>{checked ? "Every ride is different" : `${answered} of ${questions.length} answered`}</span>
        {checked ? (
          <button className="primary" onClick={onReplay}>
            Ride again
          </button>
        ) : (
          <button
            className="primary"
            disabled={answered < questions.length}
            onClick={() => onSubmit(answers, (performance.now() - startedAt.current) / 1000)}
          >
            Check my answers
          </button>
        )}
      </div>
    </section>
  );
}
