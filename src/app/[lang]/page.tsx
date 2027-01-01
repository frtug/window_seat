import type { Metadata } from "next";
import { Footer } from "@/components/home/Footer";
import { Landing } from "@/components/home/Landing";
import { JsonLd } from "@/components/JsonLd";
import { getText, languagesOf } from "@/i18n/server";
import { pathIn } from "@/i18n/languages";
import { getCatalog } from "@/lib/catalog";
import { homeJsonLd } from "@/lib/json-ld";
import { ONLINE } from "@/lib/online-server";
import { previewsOf } from "@/lib/previews";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const { lang } = await getText();
  return { alternates: { canonical: pathIn(lang, "/"), languages: languagesOf("/") } };
}

export default async function Home() {
  const text = await getText();
  return (
    <>
      <JsonLd data={homeJsonLd(text, ONLINE)} />
      <Landing hasOnline={ONLINE} previews={previewsOf(await getCatalog(text.lang))} faq={text.pages.faq} />
      <Footer path="/" />
    </>
  );
}
