import type { Metadata } from "next";
import { Online } from "@/components/online/Online";
import { getText, pageMeta } from "@/i18n/server";
import { ONLINE } from "@/lib/online-server";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const { lang, pages } = await getText();
  return pageMeta(lang, "/online", pages.onlineTitle, pages.onlineLine);
}

export default function OnlinePage() {
  return <Online isOpen={ONLINE} />;
}
