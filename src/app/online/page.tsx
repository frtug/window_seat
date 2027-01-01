import type { Metadata } from "next";
import { Online } from "@/components/online/Online";
import { ONLINE } from "@/lib/online-server";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Play online with friends, 2 to 5 players",
  description: "An online memory game for two to five players. Share one ride, answer the same questions and see who noticed the most. Join a public match or open a private lobby by link.",
  alternates: { canonical: "/online" },
};

export default function OnlinePage() {
  return <Online isOpen={ONLINE} />;
}
