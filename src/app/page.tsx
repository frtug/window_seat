import { Game } from "@/components/Game";
import { LEVELS } from "@/game/levels";
import { getCatalog } from "@/lib/catalog";

export const revalidate = 300;

export default async function Home() {
  return <Game catalog={await getCatalog()} level={LEVELS[0]} />;
}
