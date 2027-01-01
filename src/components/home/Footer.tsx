"use client";

import { Link } from "@/components/Link";
import { LANGS, LANGUAGES, pathIn } from "@/i18n/languages";
import { useText } from "@/i18n/TextProvider";
import styles from "./Home.module.css";

const MAKERS: Record<string, [name: string, href: string]> = {
  "{a}": ["Hairline", "https://github.com/lucasmarkes/hairline"],
  "{b}": ["Astryx", "https://github.com/meta/astryx"],
};

/** The path is this page without its language, to link to it in all the others. */
export function Footer({ path }: { path: string }) {
  const { t, lang } = useText();
  return (
    <footer className={styles.footer}>
      <div>
        <p className={styles.sign}>Window Seat</p>
        <nav aria-label="Window Seat">
          <Link href="/campaign">{t.campaign}</Link>
          <Link href="/online">{t.playOnline}</Link>
          <Link href="/how-to-play">{t.howToPlay}</Link>
          <a href="https://cabon.in">{t.moreFromCabon}</a>
        </nav>
        <nav aria-label={t.language} className={styles.languages}>
          {LANGS.map((code) => (
            <a key={code} href={pathIn(code, path)} hrefLang={LANGUAGES[code].tag} lang={LANGUAGES[code].tag} aria-current={code === lang ? "true" : undefined}>
              {LANGUAGES[code].name}
            </a>
          ))}
        </nav>
        <p>
          {t.scoresStay}{" "}
          {t.builtWith.split(/(\{[ab]\})/).map((part) => {
            const maker = MAKERS[part];
            return maker ? <a key={part} href={maker[1]}>{maker[0]}</a> : part;
          })}
        </p>
      </div>
    </footer>
  );
}
