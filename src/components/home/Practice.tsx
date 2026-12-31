"use client";

import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { useMemo, useState } from "react";
import type { Preview } from "@/lib/previews";
import type { Sighting } from "@/game/types";
import { View } from "../View";
import styles from "./Practice.module.css";

/** One question of each kind, with the answer still in the window. */
export function Practice({ preview }: { preview: Preview }) {
  const { level, scene, sightings } = preview;
  const [answers, setAnswers] = useState<Record<number, string>>({});

  // Three things standing still, so there is nothing to miss.
  const { still, questions } = useMemo(() => {
    const near = sightings.filter((s) => s.item.lane === "near");
    const [a, b, never] = near as [Sighting, Sighting, Sighting];
    const other = b.item.variants.find((v) => v.id !== b.variant.id) ?? b.variant;
    return {
      still: [a, b].map((s, n) => ({ ...s, startsAt: -[0.68, 0.32][n]! * level.crossSeconds })),
      questions: [
        { variant: a.variant, passed: true, why: "It's right there." },
        { variant: other, passed: other === b.variant, why: `Right thing, wrong colour. It was ${b.variant.id}.` },
        { variant: never.variant, passed: false, why: "It was never there." },
      ],
    };
  }, [sightings, level]);

  return (
    <div className={styles.practice}>
      <div>
        <h2>Some of our questions lie</h2>
        <p>Try three while the view stands still. Did it pass?</p>
        <div className={styles.window}>
          <View vehicle="train" scene={scene} sightings={still} crossSeconds={level.crossSeconds} running={false} label={still.map((s) => s.variant.label).join(" and ")} />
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
                  {answer ? `${right ? "Right" : "Wrong"}. ${why}` : "Yes or no?"}
                </p>
              </div>
              <SegmentedControl label={variant.label} value={answer ?? ""} onChange={(value) => setAnswers({ ...answers, [n]: value })}>
                <SegmentedControlItem value="yes" label="Yes" />
                <SegmentedControlItem value="no" label="No" />
              </SegmentedControl>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
