import { Button } from "@astryxdesign/core/Button";
import { Slow } from "@lucasmarkes/hairline/react";
import type { Metadata } from "next";
import Link from "next/link";
import styles from "@/components/home/Home.module.css";
import { Footer } from "@/components/home/Footer";
import { Practice } from "@/components/home/Practice";
import { JsonLd } from "@/components/JsonLd";
import { LEVELS } from "@/game/levels";
import { getCatalog } from "@/lib/catalog";
import { howToJsonLd } from "@/lib/json-ld";
import { previewsOf } from "@/lib/previews";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "How to play: rules, points and practice",
  description: "Watch the view for 30 seconds, then say what really passed. The rules of Window Seat, how points and stars work, and three practice questions to try right away.",
  alternates: { canonical: "/how-to-play" },
};

export default async function HowToPlay() {
  const previews = previewsOf(await getCatalog());
  const { points } = LEVELS[0];

  return (
    <>
      <JsonLd data={howToJsonLd()} />
      <header className={styles.nav}>
        <Link href="/" className={styles.wordmark}>Window Seat</Link>
        <Button variant="primary" label="Campaign" href="/campaign" />
      </header>
      <main>
        <section className={`${styles.section} ${styles.intro}`}>
          <h1>Watch, remember, answer</h1>
          <p>Things pass your window for 30 seconds. Then we ask about them, one by one. Clear a stage to open a faster one.</p>
        </section>
        <section id="practice" className={styles.paper}>
          <div className={styles.section}>
            <Practice preview={previews[1] ?? previews[0]!} />
          </div>
        </section>
        <section className={`${styles.section} ${styles.scoring}`}>
          <div>
            <h2>You can slow this belt. Not the ride.</h2>
            <p>Hold your pointer over it and time drags. In your seat, every view goes by once.</p>
            <dl className={styles.points}>
              <div><dt>Right answer</dt><dd>+{points.right}</dd></div>
              <div><dt>Wrong answer</dt><dd>{"\u2212"}{Math.abs(points.wrong)}</dd></div>
              <div><dt>Every answer right</dt><dd>+{points.perfect}</dd></div>
            </dl>
            <p>About 70% right clears a stage and earns one star. Every answer right earns three.</p>
          </div>
          <Slow className={styles.belt} />
        </section>
      </main>
      <Footer />
    </>
  );
}
