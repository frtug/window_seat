import { Button } from "@astryxdesign/core/Button";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import styles from "@/components/badge/Badge.module.css";
import { WinCard } from "@/components/win/WinCard";
import { readWin } from "@/game/win";
import { ONLINE } from "@/lib/online-server";

type Props = PageProps<"/win/[vehicle]/[code]">;

// Built the first time someone opens a win, then kept.
export const generateStaticParams = () => [];

async function getWin({ params }: Props) {
  const { vehicle, code } = await params;
  return readWin(vehicle, code) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { level, correct, bingo, path } = await getWin(props);
  const title = `${bingo} ${correct} of ${level.questionCount} right`;
  const description = `I cleared the ${level.name.toLowerCase()} in Window seat. Can you beat that?`;
  return {
    title,
    description,
    robots: { index: false },
    openGraph: { title, description, type: "website", siteName: "Window seat", url: path },
  };
}

export default async function WinPage(props: Props) {
  const win = await getWin(props);
  return (
    <div className={styles.page}>
      <Link href="/" className={styles.home}>Window seat</Link>
      <main className={styles.main}>
        <WinCard win={win} />
        <div className={styles.text}>
          <h1>Can you beat this?</h1>
          <p>Watch the view for {win.level.rideSeconds} seconds, then say what really passed.</p>
          <div className={styles.actions}>
            <Button size="lg" variant="primary" label="Play Window seat" href="/campaign" />
            {ONLINE && <Button size="lg" variant="secondary" label="Play together" href="/online" />}
          </div>
        </div>
      </main>
    </div>
  );
}
