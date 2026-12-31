import { Button } from "@astryxdesign/core/Button";
import styles from "./message.module.css";

export default function NotFound() {
  return (
    <main className={styles.main}>
      <h1>Wrong stop</h1>
      <p>There is no page at this address.</p>
      <Button variant="primary" size="lg" label="Back to the start" href="/" />
    </main>
  );
}
