import Link from "next/link";
import styles from "./Home.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div>
        <p className={styles.sign}>Window Seat</p>
        <nav aria-label="Footer">
          <Link href="/campaign">Campaign</Link>
          <Link href="/online">Play online</Link>
          <Link href="/how-to-play">How to play</Link>
          <a href="https://cabon.in">More from Cabon</a>
        </nav>
        <p>
          Scores stay in this browser. Built with <a href="https://github.com/lucasmarkes/hairline">Hairline</a> and{" "}
          <a href="https://github.com/meta/astryx">Astryx</a>.
        </p>
      </div>
    </footer>
  );
}
