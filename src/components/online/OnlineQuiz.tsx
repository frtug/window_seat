"use client";

import { Button } from "@astryxdesign/core/Button";
import { useEffect, useState } from "react";
import { ANSWER_SECONDS, type Phase, ranked } from "@/game/online";
import type { Variant } from "@/game/types";
import { isRtl } from "@/i18n/languages";
import { fill } from "@/i18n/talk";
import { useText } from "@/i18n/TextProvider";
import type { OnlineState } from "@/lib/online-server";
import { play } from "@/lib/sound";
import quiz from "../Quiz.module.css";
import styles from "./Online.module.css";
import { Passenger } from "./Passenger";

interface Props {
  phase: Extract<Phase, { name: "question" | "reveal" }>;
  questions: Variant[];
  state: OnlineState;
  onAnswer: (question: number, value: boolean) => Promise<{ correct: boolean; points: number } | null>;
}

interface Given {
  index: number;
  value: boolean;
  result?: { points: number } | "late";
}

/** Everyone gets the same question at the same moment. The faster the right answer, the more points. */
export function OnlineQuiz({ phase, questions, state, onAnswer }: Props) {
  const { t, lang, signed } = useText();
  const { index } = phase;
  const [given, setGiven] = useState<Given>();
  const mine = given?.index === index ? given : undefined;
  const truth = state.truths[index];
  const isOpen = phase.name === "question";
  const right = truth && mine && mine.result !== "late" ? mine.value === truth.passed : undefined;

  async function answer(value: boolean) {
    if (!isOpen || mine) return;
    setGiven({ index, value });
    play("tick");
    const result = await onAnswer(index, value).catch(() => null);
    setGiven((now) => (now?.index === index ? { ...now, result: result ?? "late" } : now));
  }

  useEffect(() => {
    if (truth) play(right ? "right" : "wrong");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per question, when its answer arrives
  }, [Boolean(truth), index]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
      event.preventDefault();
      void answer((event.key === "ArrowRight") !== isRtl(lang));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const picture = questions[index];
  if (!picture) return null;
  const points = mine?.result && mine.result !== "late" ? mine.result.points : undefined;

  return (
    <div className={styles.quiz}>
      <section className={quiz.quiz}>
        <div className={quiz.top}>
          <span>{fill(t.nOfMax, { n: index + 1, max: questions.length })}</span>
          <div className={styles.time} role="presentation">
            <div style={{ transform: `scaleX(${isOpen ? phase.left / ANSWER_SECONDS : 0})` }} />
          </div>
          <span className={quiz.points}>{isOpen ? Math.ceil(phase.left) : 0}</span>
        </div>
        <h2>{t.didItPass}</h2>
        <div key={index} className={`${quiz.card} ${right === undefined ? "" : right ? quiz.right : quiz.wrong}`}>
          <img src={picture.src} alt="" />
          <p className={quiz.name}>{picture.label}</p>
        </div>
        <p className={quiz.feedback} aria-live="polite">
          {truth
            ? `${fill(t.verdict, { verdict: right === undefined ? t.noAnswer : right ? t.right : t.wrong, fact: truth.text })}${points === undefined ? "" : ` ${signed(points, true)}`}`
            : mine?.result === "late"
              ? t.tooLate
              : mine
                ? mine.value ? t.saidYesWait : t.saidNoWait
                : isOpen
                  ? t.beQuick
                  : t.timeUp}
        </p>
        <div className={quiz.buttons}>
          <Button size="lg" variant="secondary" label={t.no} isDisabled={!isOpen || Boolean(mine)} onClick={() => answer(false)} />
          <Button size="lg" variant="primary" label={t.yes} isDisabled={!isOpen || Boolean(mine)} onClick={() => answer(true)} />
        </div>
      </section>
      <ol className={styles.board} aria-label={t.scoreboard}>
        {ranked(state.players).map((player) => (
          <li key={player.seat} data-me={player.seat === state.me}>
            <Passenger seat={player.seat} />
            <span>{player.seat === state.me ? t.you : player.name}</span>
            <b>{signed(player.points)}</b>
          </li>
        ))}
      </ol>
    </div>
  );
}
