import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Online } from "@/components/online/Online";
import { LOBBY_CODE } from "@/game/online";
import { getText, openGraph } from "@/i18n/server";
import { ONLINE } from "@/lib/online-server";

type Props = PageProps<"/[lang]/online/[lobby]">;

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t, pages } = await getText();
  const title = t.invited;
  const description = pages.lobbyLine;
  return { title, description, robots: { index: false }, openGraph: openGraph(lang, { title, description }) };
}

/** Opening the page does not take a seat yet: chat apps open links too, to show a preview. */
export default async function LobbyPage({ params }: Props) {
  const { lobby } = await params;
  if (!LOBBY_CODE.test(lobby)) notFound();
  return <Online isOpen={ONLINE} lobby={lobby} />;
}
