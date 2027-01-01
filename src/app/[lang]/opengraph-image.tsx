import { imageText, shareImage } from "@/lib/share-image";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Window Seat, a memory game in seven rides, from a bicycle to an airplane";

export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return shareImage(lang, "Window Seat", imageText(lang).t.slogan);
}
