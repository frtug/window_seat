import type { Metadata } from "next";
import { Dashboard } from "@/components/dashboard/Dashboard";
import { getText, pageMeta } from "@/i18n/server";
import { getCatalog } from "@/lib/catalog";
import { ONLINE } from "@/lib/online-server";
import { previewsOf } from "@/lib/previews";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const { lang, pages } = await getText();
  return pageMeta(lang, "/campaign", pages.campaignTitle, pages.campaignLine);
}

export default async function Campaign() {
  const { lang } = await getText();
  return <Dashboard hasOnline={ONLINE} previews={previewsOf(await getCatalog(lang))} />;
}
