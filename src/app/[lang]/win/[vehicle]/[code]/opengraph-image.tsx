import { notFound } from "next/navigation";
import { readWin } from "@/game/win";
import { fill } from "@/i18n/talk";
import { imageText, shareImage } from "@/lib/share-image";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "A cleared stage in Window Seat, with its stars and points";

export default async function Image({ params }: { params: Promise<{ lang: string; vehicle: string; code: string }> }) {
  const { lang, vehicle, code } = await params;
  const win = readWin(vehicle, code) ?? notFound();
  const { level, correct, points, stars } = win;
  const { t, bingo, ride } = imageText(lang);
  const line = `${ride(level)}: ${fill(t.winLine, { n: correct, max: level.questionCount, points })}`;
  return shareImage(lang, bingo(win), line, { levels: [level], stars: [stars] });
}
