import type { Metadata } from "next";
import { notFound } from "next/navigation";
import styles from "@/components/badge/Badge.module.css";
import { BadgeCard } from "@/components/badge/BadgeCard";
import { BadgeText } from "@/components/badge/BadgeText";
import { Link } from "@/components/Link";
import { LanguagePicker } from "@/components/LanguagePicker";
import { readBadge } from "@/game/badge";
import { pathIn } from "@/i18n/languages";
import { getText, openGraph } from "@/i18n/server";
import { fill } from "@/i18n/talk";

type Props = PageProps<"/[lang]/badge/[stars]">;

// Built the first time someone opens a badge, then kept.
export const generateStaticParams = () => [];

const getBadge = async ({ params }: Props) => readBadge((await params).stars) ?? notFound();

export async function generateMetadata(props: Props): Promise<Metadata> {
  const badge = await getBadge(props);
  const { lang, pages, badgeTitle } = await getText();
  const title = fill(pages.badgeTitle, { title: badgeTitle(badge), n: badge.total, max: badge.stars.length * 3 });
  const description = pages.badgeLine;
  return {
    title,
    description,
    robots: { index: false },
    openGraph: openGraph(lang, { title, description, url: pathIn(lang, `/badge/${badge.code}`) }),
  };
}

export default async function BadgePage(props: Props) {
  const badge = await getBadge(props);
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.home}>Window Seat</Link>
        <LanguagePicker path={`/badge/${badge.code}`} />
      </header>
      <main className={styles.main}>
        <BadgeCard badge={badge} />
        <BadgeText badge={badge} />
      </main>
    </div>
  );
}
