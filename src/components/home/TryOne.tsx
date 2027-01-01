"use client";

import { Button } from "@astryxdesign/core/Button";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Sighting } from "@/game/types";
import type { Preview } from "@/lib/previews";
import { View } from "../View";
import styles from "./TryOne.module.css";

const CROSS_SECONDS = 2.8;
const STARTS = [0.3, 1.7, 3.1];
const SECONDS = 6;

/** The whole game in six seconds: three things pass, then one question. */
export function TryOne({ preview: { scene, sightings } }: { preview: Preview }) {
  const [phase, setPhase] = useState<"ready" | "ride" | "ask" | "right" | "wrong">("ready");
  const [tries, setTries] = useState(0);
  const question = useRef<HTMLParagraphElement>(null);

  const { passing, asked, passed } = useMemo(() => {
    const near = sightings.filter((s) => s.item.lane === "near").slice(0, 3);
    const passing: Sighting[] = near.map((s, n) => ({ ...s, startsAt: STARTS[n]! }));
    // The right thing in the wrong colour: the trick the game likes best.
    const middle = near[1]!;
    return { passing, passed: middle.variant, asked: middle.item.variants.find((v) => v.id !== middle.variant.id) ?? middle.variant };
  }, [sightings]);

  useEffect(() => {
    if (phase === "ask") question.current?.focus({ preventScroll: true });
  }, [phase]);

  const start = () => {
    setTries(tries + 1);
    setPhase("ride");
  };
  const answer = (yes: boolean) => setPhase(yes === (asked === passed) ? "right" : "wrong");
  const done = phase === "right" || phase === "wrong";

  return (
    <div className={styles.try}>
      <View
        key={tries}
        vehicle="train"
        scene={scene}
        sightings={phase === "ready" ? [] : passing}
        crossSeconds={CROSS_SECONDS}
        running={phase === "ride"}
        onFrame={(seconds) => seconds >= SECONDS && setPhase("ask")}
        label="The view from the train: farm country"
      >
        {phase === "ready" && <Button size="lg" variant="primary" label="Start the six-second ride" onClick={start} />}
        {(phase === "ask" || done) && (
          <div className={styles.card}>
            <img src={done ? passed.src : asked.src} alt="" />
            <p ref={question} tabIndex={-1} className={styles.ask} aria-live="polite">
              {phase === "ask" ? `${asked.label}. Did it pass?` : phase === "right" ? "You were watching." : "It fooled you."}
            </p>
            {done && <p>It was a {passed.label.toLowerCase()}. Right thing, wrong colour: that&apos;s the game.</p>}
            <div className={styles.buttons}>
              {done ? (
                <>
                  <Button size="lg" variant="primary" label="Play stage 1" href="/ride/bicycle" />
                  <Button size="lg" variant="secondary" label="Look again" onClick={start} />
                </>
              ) : (
                <>
                  <Button size="lg" variant="secondary" label="No" onClick={() => answer(false)} />
                  <Button size="lg" variant="primary" label="Yes" onClick={() => answer(true)} />
                </>
              )}
            </div>
          </div>
        )}
      </View>
    </div>
  );
}
