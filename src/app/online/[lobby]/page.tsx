import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Online } from "@/components/online/Online";
import { LOBBY_CODE } from "@/game/online";
import { ONLINE } from "@/lib/online-server";

type Props = PageProps<"/online/[lobby]">;

const title = "You're invited to a ride";
const description = "Join my private lobby in Window Seat. Same view, same questions, best memory wins.";
export const metadata: Metadata = {
  title,
  description,
  robots: { index: false },
  openGraph: { title, description, type: "website", siteName: "Window Seat" },
};

/** Opening the page does not take a seat yet: chat apps open links too, to show a preview. */
export default async function LobbyPage({ params }: Props) {
  const { lobby } = await params;
  if (!LOBBY_CODE.test(lobby)) notFound();
  return <Online isOpen={ONLINE} lobby={lobby} />;
}
