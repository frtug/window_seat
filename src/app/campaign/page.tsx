import type { Metadata } from "next";
import { Dashboard } from "@/components/dashboard/Dashboard";
import { getCatalog } from "@/lib/catalog";
import { ONLINE } from "@/lib/online-server";
import { previewsOf } from "@/lib/previews";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Campaign: seven rides, each faster than the last",
  description: "Seven stages of a free memory game, from an 18 km/h bicycle to an 850 km/h airplane. Clear a stage to open the next, collect stars and earn a badge to share.",
  alternates: { canonical: "/campaign" },
};

export default async function Campaign() {
  return <Dashboard hasOnline={ONLINE} previews={previewsOf(await getCatalog())} />;
}
