"use client";

import { Button } from "@astryxdesign/core/Button";
import { useEffect } from "react";
import { useText } from "@/i18n/TextProvider";
import styles from "./message.module.css";

export default function ErrorPage({ error }: { error: Error }) {
  const { t } = useText();
  useEffect(() => console.error(error), [error]);
  return (
    <main className={styles.main}>
      <h1>{t.brokeDown}</h1>
      <p>{t.brokeDownLine}</p>
      <Button variant="primary" size="lg" label={t.loadAgain} onClick={() => window.location.reload()} />
    </main>
  );
}
