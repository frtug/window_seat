import styles from "./Home.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div>
        <p className={styles.sign}>Window seat</p>
        <p>
          Scores stay in this browser. Built with <a href="https://github.com/lucasmarkes/hairline">Hairline</a> and{" "}
          <a href="https://github.com/meta/astryx">Astryx</a>.
        </p>
      </div>
    </footer>
  );
}
