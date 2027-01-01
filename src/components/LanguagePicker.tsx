"use client";

import { useEffect, useState } from "react";
import { type Lang, langFor, LANGS, LANGUAGES, pathIn } from "@/i18n/languages";
import { useText } from "@/i18n/TextProvider";
import styles from "./LanguagePicker.module.css";

const KEY = "window-seat:language";

/** The language this player chose before, else the first one their browser asks for that the game speaks. */
function wantedLang(): Lang | undefined {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {
    // Without storage the browser's own languages decide.
  }
  for (const tag of saved ? [saved] : navigator.languages) {
    const lang = langFor(tag);
    if (lang) return lang;
  }
  return undefined;
}

/** Opens this page in another language. Players whose browser speaks one of them also see an invitation in it. */
export function LanguagePicker({ path }: { path: string }) {
  const { lang, t } = useText();
  const [wanted, setWanted] = useState<Lang>();
  useEffect(() => setWanted(wantedLang()), []);

  function go(to: Lang) {
    try {
      localStorage.setItem(KEY, to);
    } catch {
      // The address still holds the language.
    }
    // A full load, because the language belongs to the whole document.
    window.location.assign(pathIn(to, path));
  }

  return (
    <div className={styles.picker} data-inviting={wanted !== undefined && wanted !== lang}>
      {wanted && wanted !== lang && (
        <button type="button" className={styles.invite} lang={LANGUAGES[wanted].tag} onClick={() => go(wanted)}>
          <span className={styles.long}>{LANGUAGES[wanted].invite}</span>
          <span className={styles.short}>{LANGUAGES[wanted].name}</span>
        </button>
      )}
      <label className={styles.choice}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18" />
        </svg>
        <span>{LANGUAGES[lang].name}</span>
        <select aria-label={t.language} value={lang} onChange={(event) => go(event.target.value as Lang)}>
          {LANGS.map((code) => (
            <option key={code} value={code} lang={LANGUAGES[code].tag}>{LANGUAGES[code].name}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
