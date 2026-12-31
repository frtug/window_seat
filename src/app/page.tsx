import { Button } from "@astryxdesign/core/Button";
import { Slow } from "@lucasmarkes/hairline/react";
import { HeroWindow } from "@/components/home/HeroWindow";
import { Practice } from "@/components/home/Practice";
import { RideList } from "@/components/home/RideList";

import styles from "@/components/home/Home.module.css";
import { createRound, placeFor } from "@/game/engine";
import { LEVELS } from "@/game/levels";
import type { Level, Scene, Sighting } from "@/game/types";
import { getCatalog } from "@/lib/catalog";

export const revalidate = 300;

export interface Preview {
  level: Level;
  scene: Scene;
  sightings: Sighting[];
}

export default async function Home() {
  const catalog = await getCatalog();
  const previews: Preview[] = LEVELS.map((level) => ({
    level,
    scene: placeFor(catalog, level).scene,
    sightings: createRound(catalog, level, level.id * 7).sightings,
  }));
  const [first] = LEVELS;

  return (
    <>
      <header className={styles.nav}>
        <a href="#top" className={styles.wordmark}>Window seat</a>
        <nav aria-label="On this page">
          <a href="#rides">Rides</a>
          <a href="#scoring">Scoring</a>
        </nav>
      </header>

      <main id="top">
        <section className={styles.hero}>
          <div className={styles.pitch}>
            <h1>Look out the window. Remember it.</h1>
            <div>
              <p>Six rides, each faster than the last. Then we ask what passed.</p>
              <Button variant="primary" size="lg" label={`Start on the ${first.name.toLowerCase()}`} href={`/ride/${first.vehicle}`} />
            </div>
          </div>
          <HeroWindow previews={previews} />
        </section>

        <section id="rides" className={styles.section}>
          <h2>Six seats, slow to fast</h2>
          <RideList previews={previews} />
        </section>

        <section className={styles.paper}>
          <div className={styles.section}>
            <Practice preview={previews[1] ?? previews[0]!} />
          </div>
        </section>

        <section id="scoring" className={`${styles.section} ${styles.scoring}`}>
          <div>
            <h2>You can slow this belt. Not the ride.</h2>
            <p>Hold your pointer over it and time drags. In your seat, every view goes by once.</p>
            <dl className={styles.points}>
              <div><dt>Right answer</dt><dd>+{first.points.right}</dd></div>
              <div><dt>Wrong answer</dt><dd>{"\u2212"}{Math.abs(first.points.wrong)}</dd></div>
              <div><dt>Every answer right</dt><dd>+{first.points.perfect}</dd></div>
            </dl>
            <p>Get seven in ten right and the next seat opens.</p>
          </div>
          <Slow className={styles.belt} />
        </section>
      </main>

      <footer className={styles.footer}>
        <div>
          <p className={styles.sign}>Window seat</p>
          <p>
            Scores stay in this browser. Built with <a href="https://github.com/lucasmarkes/hairline">Hairline</a> and{" "}
            <a href="https://github.com/meta/astryx">Astryx</a>.
          </p>
        </div>
      </footer>
    </>
  );
}
