import type { Metadata } from "next";
import { Dashboard } from "@/components/dashboard/Dashboard";
import { getCatalog } from "@/lib/catalog";
import { ONLINE } from "@/lib/online-server";
import { previewsOf } from "@/lib/previews";

export const revalidate = 300;
export const metadata: Metadata = { title: "Campaign" };

export default async function Campaign() {
  return <Dashboard hasOnline={ONLINE} previews={previewsOf(await getCatalog())} />;
}
