import { notFound } from "next/navigation";
import { readWin } from "@/game/win";
import { shareImage } from "@/lib/share-image";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "A cleared stage in Window seat, with its stars and points";

export default async function Image({ params }: { params: Promise<{ vehicle: string; code: string }> }) {
  const { vehicle, code } = await params;
  const { level, bingo, correct, points, stars } = readWin(vehicle, code) ?? notFound();
  return shareImage(bingo, `${level.name}: ${correct} of ${level.questionCount} right, ${points} points`, { levels: [level], stars: [stars] });
}
