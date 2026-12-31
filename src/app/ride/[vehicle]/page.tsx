import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Game } from "@/components/Game";
import { placeFor } from "@/game/engine";
import { LEVELS } from "@/game/levels";
import { getCatalog } from "@/lib/catalog";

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
  return { title: `${level.name}, ${level.place}` };
}

export default async function RidePage(props: Props) {
  const level = await getLevel(props);
  const { scene, items } = placeFor(await getCatalog(), level);
  return <Game key={level.id} catalog={{ version: 1, items, scenes: [scene] }} level={level} />;
}
