"use client";

import { Button } from "@astryxdesign/core/Button";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { useEffect, useRef, useState } from "react";
import type { Level, Question } from "@/game/types";
import { isRtl } from "@/i18n/languages";
import { fill } from "@/i18n/talk";
import { useText } from "@/i18n/TextProvider";
import { play } from "@/lib/sound";
import styles from "./Quiz.module.css";

const SHOW_RIGHT_MS = 800;
const SHOW_WRONG_MS = 1700; // long enough to read what really happened

interface Props {
  level: Level;
  questions: Question[];
  onDone: (answers: boolean[], seconds: number) => void;
}

/** One question at a time, checked straight away. Arrow keys work too. */
export function Quiz({ level, questions, onDone }: Props) {
  const { t, lang, explain, signed } = useText();
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [showing, setShowing] = useState(false); // the answer to the last question is on screen
  const askedAt = useRef(0);
  const thinking = useRef(0);
  const title = useRef<HTMLHeadingElement>(null);

  const index = showing ? answers.length - 1 : answers.length;
  const question = questions[index];
  const isRight = (n: number) => answers[n] === questions[n]?.passed;
  const right = answers.filter((_, n) => isRight(n)).length;
  const points = right * level.points.right + (answers.length - right) * level.points.wrong;
  const streak = answers.length - 1 - answers.findLastIndex((_, n) => !isRight(n));

  function answer(value: boolean) {
    if (showing || !question) return;
    thinking.current += performance.now() - askedAt.current;
    setAnswers([...answers, value]);
    setShowing(true);
    play(value === question.passed ? "right" : "wrong");
  }

  useEffect(() => title.current?.focus({ preventScroll: true }), []);
  useEffect(() => {
    if (!showing) askedAt.current = performance.now();
  }, [showing]);

  useEffect(() => {
    if (!showing) return;
    const last = answers.length - 1;
    const timer = setTimeout(
      () => {
        if (answers.length === questions.length) onDone(answers, thinking.current / 1000);
        else setShowing(false);
      },
      answers[last] === questions[last]?.passed ? SHOW_RIGHT_MS : SHOW_WRONG_MS,
    );
    return () => clearTimeout(timer);
    // onDone is new on every render and must not restart the timer.
  }, [showing, answers, questions]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
      event.preventDefault();
      // The arrow points at its button, and in Arabic they stand the other way round.
      answer((event.key === "ArrowRight") !== isRtl(lang));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!question) return null;
  const correct = showing && isRight(index);

  return (
    <section className={styles.quiz}>
      <div className={styles.top}>
        <span>{fill(t.nOfMax, { n: index + 1, max: questions.length })}</span>
        <ProgressBar label={t.answered} isLabelHidden value={answers.length} max={questions.length} />
        <span className={styles.points}>{signed(points)}</span>
      </div>

      <h2 ref={title} tabIndex={-1}>{t.didItPass}</h2>
      <div key={index} className={`${styles.card} ${showing ? (correct ? styles.right : styles.wrong) : ""}`}>
        <img src={question.variant.src} alt="" />
        <p className={styles.name}>{question.variant.label}</p>
      </div>
      <p className={styles.feedback} aria-live="polite">
        {showing
          ? `${fill(t.verdict, { verdict: correct ? t.right : t.wrong, fact: explain(question) })}${correct && streak > 2 ? ` ${fill(t.inARow, { n: streak })}` : ""}`
          : t.sameThing}
      </p>

      <div className={styles.buttons}>
        <Button size="lg" variant="secondary" label={t.no} onClick={() => answer(false)} />
        <Button size="lg" variant="primary" label={t.yes} onClick={() => answer(true)} />
      </div>
      <p className={styles.keys}>{t.keys}</p>
    </section>
  );
}
