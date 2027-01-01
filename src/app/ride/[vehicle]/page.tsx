import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Game } from "@/components/Game";
import { placeFor } from "@/game/engine";
import { JsonLd } from "@/components/JsonLd";
import { LEVELS } from "@/game/levels";
import { getCatalog } from "@/lib/catalog";
import { pageJsonLd } from "@/lib/json-ld";

export const revalidate = 300;
export const dynamicParams = false;

type Props = PageProps<"/ride/[vehicle]">;

export const generateStaticParams = () => LEVELS.map(({ vehicle }) => ({ vehicle }));

async function getLevel({ params }: Props) {
  const { vehicle } = await params;
  return LEVELS.find((level) => level.vehicle === vehicle) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const level = await getLevel(props);
  return {
    title: `${level.name} ride, ${level.place}: stage ${level.id}`,
    description: `Stage ${level.id} of Window Seat, a free memory game. ${level.itemCount} things pass your window in ${level.rideSeconds} seconds at ${level.kmh} km/h. Then ${level.questionCount} questions: what really passed, and in which colour?`,
    alternates: { canonical: `/ride/${level.vehicle}` },
  };
}

export default async function RidePage(props: Props) {
  const level = await getLevel(props);
  const { scene, items } = placeFor(await getCatalog(), level);
  return (
    <>
      <JsonLd data={pageJsonLd(["Campaign", "/campaign"], [level.name, `/ride/${level.vehicle}`])} />
      <Game key={level.id} catalog={{ version: 1, items, scenes: [scene] }} level={level} />
    </>
  );
}
