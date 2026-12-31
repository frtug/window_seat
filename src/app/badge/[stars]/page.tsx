import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import styles from "@/components/badge/Badge.module.css";
import { BadgeCard } from "@/components/badge/BadgeCard";
import { BadgeText } from "@/components/badge/BadgeText";
import { readBadge } from "@/game/badge";

type Props = PageProps<"/badge/[stars]">;

// Built the first time someone opens a badge, then kept.
export const generateStaticParams = () => [];

const getBadge = async ({ params }: Props) => readBadge((await params).stars) ?? notFound();

export async function generateMetadata(props: Props): Promise<Metadata> {
  const badge = await getBadge(props);
  const title = `${badge.title}: ${badge.total} of ${badge.stars.length * 3} stars`;
  const description = "I cleared all six rides in Window seat. Can you beat that?";
  return {
    title,
    description,
    robots: { index: false },
    openGraph: { title, description, type: "website", siteName: "Window seat", url: `/badge/${badge.code}` },
  };
}

export default async function BadgePage(props: Props) {
  const badge = await getBadge(props);
  return (
    <div className={styles.page}>
      <Link href="/" className={styles.home}>Window seat</Link>
      <main className={styles.main}>
        <BadgeCard badge={badge} />
        <BadgeText badge={badge} />
      </main>
    </div>
  );
}
