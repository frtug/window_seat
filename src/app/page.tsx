import type { Metadata } from "next";
import { Footer } from "@/components/home/Footer";
import { Landing } from "@/components/home/Landing";
import { JsonLd } from "@/components/JsonLd";
import { getCatalog } from "@/lib/catalog";
import { homeJsonLd } from "@/lib/json-ld";
import { ONLINE } from "@/lib/online-server";
import { previewsOf } from "@/lib/previews";

export const revalidate = 300;
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
    return (
    <>
      <JsonLd data={homeJsonLd(ONLINE)} />
      <Landing hasOnline={ONLINE} previews={previewsOf(await getCatalog())} />
      <Footer />
    </>
  );
}
