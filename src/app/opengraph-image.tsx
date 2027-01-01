import { shareImage } from "@/lib/share-image";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Window Seat, a memory game in seven rides, from a bicycle to an airplane";

export default function Image() {
  return shareImage("Window Seat", "Look out the window. Remember it.");
}
