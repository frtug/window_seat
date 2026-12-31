import { Footer } from "@/components/home/Footer";
import { Landing } from "@/components/home/Landing";
import { getCatalog } from "@/lib/catalog";
import { ONLINE } from "@/lib/online-server";
import { previewsOf } from "@/lib/previews";

export const revalidate = 300;

export default async function Home() {
  const previews = previewsOf(await getCatalog());
  return (
    <>
      <Landing hasOnline={ONLINE} preview={previews.find((p) => p.level.vehicle === "bullet-train") ?? previews[0]!} />
      <Footer />
    </>
  );
}
