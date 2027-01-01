import { notFound } from "next/navigation";
import { readBadge } from "@/game/badge";
import { imageText, shareImage } from "@/lib/share-image";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "A Window Seat badge with the stars from every ride";

export default async function Image({ params }: { params: Promise<{ lang: string; stars: string }> }) {
  const { lang, stars } = await params;
  const badge = readBadge(stars) ?? notFound();
  const { badgeTitle, badgeLine } = imageText(lang);
  return shareImage(lang, badgeTitle(badge), badgeLine(badge), badge);
}
