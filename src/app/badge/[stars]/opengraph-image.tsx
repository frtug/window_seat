import { notFound } from "next/navigation";
import { readBadge } from "@/game/badge";
import { shareImage } from "@/lib/share-image";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "A Window seat badge with the stars from all six rides";

export default async function Image({ params }: { params: Promise<{ stars: string }> }) {
  const badge = readBadge((await params).stars) ?? notFound();
  return shareImage(badge.title, `All six stages cleared, ${badge.total} of ${badge.stars.length * 3} stars`, badge.stars);
}
