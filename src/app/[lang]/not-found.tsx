"use client";

import { Button } from "@astryxdesign/core/Button";
import { useText } from "@/i18n/TextProvider";
import styles from "./message.module.css";

export default function NotFound() {
  const { t } = useText();
  return (
    <main className={styles.main}>
      <h1>{t.wrongStop}</h1>
      <p>{t.wrongStopLine}</p>
      <Button variant="primary" size="lg" label={t.backToStart} href="/" />
    </main>
  );
}
