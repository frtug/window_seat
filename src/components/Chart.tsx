"use client";

import { Button } from "@astryxdesign/core/Button";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { useEffect, useRef, useState } from "react";
import type { Level, Question, Score } from "@/game/types";
import { passMark } from "@/game/engine";
import { levelAfter } from "@/lib/progress";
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
  const next = levelAfter(level);
  const passed = result !== undefined && result.correct >= passMark(level);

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
            Answered in {result.seconds.toFixed(1)} seconds
            {next && !passed && (
              <>
                <br />
                Get {passMark(level)} right to open the {next.name.toLowerCase()}
              </>
            )}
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
              {checked ? (
                <span className={styles.said}>You said {answers[n] ? "yes" : "no"}</span>
              ) : (
                <SegmentedControl
                  label={variant.label}
                  value={answers[n] === undefined ? "" : answers[n] ? "yes" : "no"}
                  onChange={(value) => answer(n, value === "yes")}
                >
                  <SegmentedControlItem value="yes" label="Yes" />
                  <SegmentedControlItem value="no" label="No" />
                </SegmentedControl>
              )}
            </li>
          );
        })}
      </ol>

      <div className={styles.foot}>
        <span>{checked ? "Every ride is different" : `${answered} of ${questions.length} answered`}</span>
        {checked ? (
          <div className={styles.actions}>
            <Button size="lg" variant={next && passed ? "secondary" : "primary"} label="Ride again" onClick={onReplay} />
            {next && passed && (
              <Button size="lg" variant="primary" label={`Take the ${next.name.toLowerCase()}`} href={`/ride/${next.vehicle}`} />
            )}
          </div>
        ) : (
          <Button
            size="lg"
            variant="primary"
            label="Check my answers"
            isDisabled={answered < questions.length}
            onClick={() => onSubmit(answers, (performance.now() - startedAt.current) / 1000)}
          />
        )}
      </div>
    </section>
  );
}
