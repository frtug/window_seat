"use client";

import { Button } from "@astryxdesign/core/Button";
import { useEffect, useState } from "react";
import { ANSWER_SECONDS, type Phase, ranked } from "@/game/online";
import type { Variant } from "@/game/types";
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
      void answer(event.key === "ArrowRight");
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
          <span>{index + 1} of {questions.length}</span>
          <div className={styles.time} role="presentation">
            <div style={{ transform: `scaleX(${isOpen ? phase.left / ANSWER_SECONDS : 0})` }} />
          </div>
          <span className={quiz.points}>{isOpen ? Math.ceil(phase.left) : 0}</span>
        </div>
        <h2>Did it pass?</h2>
        <div key={index} className={`${quiz.card} ${right === undefined ? "" : right ? quiz.right : quiz.wrong}`}>
          <img src={picture.src} alt="" />
          <p className={quiz.name}>{picture.label}</p>
        </div>
        <p className={quiz.feedback} aria-live="polite">
          {truth
            ? `${right === undefined ? "No answer" : right ? "Right" : "Wrong"}. ${truth.text}.${points === undefined ? "" : ` ${points > 0 ? "+" : "\u2212"}${Math.abs(points)}`}`
            : mine?.result === "late"
              ? "That was too late."
              : mine
                ? `You said ${mine.value ? "yes" : "no"}. Waiting for the others.`
                : isOpen
                  ? "Same thing, same colour? Be quick!"
                  : "Time is up."}
        </p>
        <div className={quiz.buttons}>
          <Button size="lg" variant="secondary" label="No" isDisabled={!isOpen || Boolean(mine)} onClick={() => answer(false)} />
          <Button size="lg" variant="primary" label="Yes" isDisabled={!isOpen || Boolean(mine)} onClick={() => answer(true)} />
        </div>
      </section>
      <ol className={styles.board} aria-label="Scoreboard">
        {ranked(state.players).map((player) => (
          <li key={player.seat} data-me={player.seat === state.me}>
            <Passenger seat={player.seat} />
            <span>{player.seat === state.me ? "You" : player.name}</span>
            <b>{String(player.points).replace("-", "\u2212")}</b>
          </li>
        ))}
      </ol>
    </div>
  );
}
