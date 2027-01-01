"use client";

import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { useMemo, useState } from "react";
import { fill } from "@/i18n/talk";
import { useText } from "@/i18n/TextProvider";
import type { Preview } from "@/lib/previews";
import type { Sighting } from "@/game/types";
import { View } from "../View";
import styles from "./Practice.module.css";

/** One question of each kind, with the answer still in the window. */
export function Practice({ preview }: { preview: Preview }) {
  const { level, scene, sightings } = preview;
  const { t, thing } = useText();
  const [answers, setAnswers] = useState<Record<number, string>>({});

  // Three things standing still, so there is nothing to miss.
  const { still, questions } = useMemo(() => {
    const near = sightings.filter((s) => s.item.lane === "near");
    const [a, b, never] = near as [Sighting, Sighting, Sighting];
    const other = b.item.variants.find((v) => v.id !== b.variant.id) ?? b.variant;
    return {
      still: [a, b].map((s, n) => ({ ...s, startsAt: -[0.68, 0.32][n]! * level.crossSeconds })),
      questions: [
        { variant: a.variant, passed: true, why: t.rightThere },
        { variant: other, passed: other === b.variant, why: fill(t.wrongColour, { color: b.variant.id, thing: thing(b.variant) }) },
        { variant: never.variant, passed: false, why: t.neverThere },
      ],
    };
  }, [sightings, level, t, thing]);

  return (
    <div className={styles.practice}>
      <div>
        <h2>{t.questionsLie}</h2>
        <p>{t.questionsLieLine}</p>
        <div className={styles.window}>
          <View vehicle="train" scene={scene} sightings={still} crossSeconds={level.crossSeconds} running={false} label={still.map((s) => s.variant.label).join(", ")} />
        </div>
      </div>
      <ul className={styles.questions}>
        {questions.map(({ variant, passed, why }, n) => {
          const answer = answers[n];
          const right = answer === (passed ? "yes" : "no");
          return (
            <li key={variant.src}>
              <img src={variant.src} alt="" />
              <div>
                <h3>{variant.label}</h3>
                <p aria-live="polite" className={answer ? (right ? styles.right : styles.wrong) : undefined}>
                  {answer ? fill(t.verdict, { verdict: right ? t.right : t.wrong, fact: why }) : t.yesOrNo}
                </p>
              </div>
              <SegmentedControl label={variant.label} value={answer ?? ""} onChange={(value) => setAnswers({ ...answers, [n]: value })}>
                <SegmentedControlItem value="yes" label={t.yes} />
                <SegmentedControlItem value="no" label={t.no} />
              </SegmentedControl>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
