import { Button } from "@astryxdesign/core/Button";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import styles from "@/components/badge/Badge.module.css";
import { WinCard } from "@/components/win/WinCard";
import { Link } from "@/components/Link";
import { LanguagePicker } from "@/components/LanguagePicker";
import { readWin } from "@/game/win";
import { pathIn } from "@/i18n/languages";
import { getText, openGraph } from "@/i18n/server";
import { fill } from "@/i18n/talk";
import { ONLINE } from "@/lib/online-server";

type Props = PageProps<"/[lang]/win/[vehicle]/[code]">;

// Built the first time someone opens a win, then kept.
export const generateStaticParams = () => [];

async function getWin({ params }: Props) {
  const { vehicle, code } = await params;
  return readWin(vehicle, code) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const win = await getWin(props);
  const { lang, pages, bingo, inside } = await getText();
  const title = fill(pages.winTitle, { bingo: bingo(win), n: win.correct, max: win.level.questionCount });
  const description = fill(pages.winLine, { ride: inside(win.level) });
  return {
    title,
    description,
    robots: { index: false },
    openGraph: openGraph(lang, { title, description, url: pathIn(lang, win.path) }),
  };
}

export default async function WinPage(props: Props) {
  const win = await getWin(props);
  const { t } = await getText();
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.home}>Window Seat</Link>
        <LanguagePicker path={win.path} />
      </header>
      <main className={styles.main}>
        <WinCard win={win} />
        <div className={styles.text}>
          <h1>{t.canYouBeat}</h1>
          <p>{t.canYouBeatWin}</p>
          <div className={styles.actions}>
            <Button size="lg" variant="primary" label={t.playGame} href="/campaign" />
            {ONLINE && <Button size="lg" variant="secondary" label={t.playTogether} href="/online" />}
          </div>
        </div>
      </main>
    </div>
  );
}
