import { Button } from "@astryxdesign/core/Button";
import { Slow } from "@lucasmarkes/hairline/react";
import type { Metadata } from "next";
import styles from "@/components/home/Home.module.css";
import { Footer } from "@/components/home/Footer";
import { Practice } from "@/components/home/Practice";
import { Link } from "@/components/Link";
import { LanguagePicker } from "@/components/LanguagePicker";
import { JsonLd } from "@/components/JsonLd";
import { LEVELS } from "@/game/levels";
import { getText, pageMeta } from "@/i18n/server";
import { getCatalog } from "@/lib/catalog";
import { howToJsonLd } from "@/lib/json-ld";
import { previewsOf } from "@/lib/previews";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const { lang, pages } = await getText();
  return pageMeta(lang, "/how-to-play", pages.howTitle, pages.howLine);
}

export default async function HowToPlay() {
  const text = await getText();
  const { t, signed } = text;
  const previews = previewsOf(await getCatalog(text.lang));
  const { points } = LEVELS[0];

  return (
    <>
      <JsonLd data={howToJsonLd(text)} />
      <header className={styles.nav}>
        <Link href="/" className={styles.wordmark}>Window Seat</Link>
        <div className={styles.tools}>
          <LanguagePicker path="/how-to-play" />
          <Button variant="primary" label={t.campaign} href="/campaign" />
        </div>
      </header>
      <main>
        <section className={`${styles.section} ${styles.intro}`}>
          <h1>{t.howTitle}</h1>
          <p>{t.howLine}</p>
        </section>
        <section id="practice" className={styles.paper}>
          <div className={styles.section}>
            <Practice preview={previews[1] ?? previews[0]!} />
          </div>
        </section>
        <section className={`${styles.section} ${styles.scoring}`}>
          <div>
            <h2>{t.belt}</h2>
            <p>{t.beltLine}</p>
            <dl className={styles.points}>
              <div><dt>{t.rightAnswer}</dt><dd>{signed(points.right, true)}</dd></div>
              <div><dt>{t.wrongAnswer}</dt><dd>{signed(points.wrong)}</dd></div>
              <div><dt>{t.everyRight}</dt><dd>{signed(points.perfect, true)}</dd></div>
            </dl>
            <p>{t.starRules}</p>
          </div>
          <Slow className={styles.belt} label={t.belt} />
        </section>
      </main>
      <Footer path="/how-to-play" />
    </>
  );
}
