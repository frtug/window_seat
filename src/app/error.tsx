"use client";

import { Button } from "@astryxdesign/core/Button";
import { useEffect } from "react";
import styles from "./message.module.css";

export default function ErrorPage({ error }: { error: Error }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className={styles.main}>
      <h1>The ride broke down</h1>
      <p>Your scores are safe. Load the page again to carry on.</p>
      <Button variant="primary" size="lg" label="Load again" onClick={() => window.location.reload()} />
    </main>
  );
}
