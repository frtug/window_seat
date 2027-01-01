import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Game } from "@/components/Game";
import { placeFor } from "@/game/engine";
import { JsonLd } from "@/components/JsonLd";
import { LEVELS } from "@/game/levels";
import { getText, pageMeta } from "@/i18n/server";
import { fill } from "@/i18n/talk";
import { getCatalog } from "@/lib/catalog";
import { pageJsonLd } from "@/lib/json-ld";

export const revalidate = 300;
export const dynamicParams = false;

type Props = PageProps<"/[lang]/ride/[vehicle]">;

export const generateStaticParams = () => LEVELS.map(({ vehicle }) => ({ vehicle }));

async function getLevel({ params }: Props) {
  const { vehicle } = await params;
  return LEVELS.find((level) => level.vehicle === vehicle) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const level = await getLevel(props);
  const { lang, pages, ride, place } = await getText();
  return pageMeta(
    lang,
    `/ride/${level.vehicle}`,
    fill(pages.rideTitle, { ride: ride(level), place: place(level), n: level.id }),
    fill(pages.rideLine, { n: level.id, items: level.itemCount, seconds: level.rideSeconds, kmh: level.kmh, max: level.questionCount }),
  );
}

export default async function RidePage(props: Props) {
  const level = await getLevel(props);
  const text = await getText();
  const { scene, items } = placeFor(await getCatalog(text.lang), level);
  return (
    <>
      <JsonLd data={pageJsonLd(text, [text.t.campaign, "/campaign"], [text.ride(level), `/ride/${level.vehicle}`])} />
      <Game key={level.id} catalog={{ version: 1, items, scenes: [scene] }} level={level} />
    </>
  );
}
