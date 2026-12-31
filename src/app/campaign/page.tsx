import type { Metadata } from "next";
import { Dashboard } from "@/components/dashboard/Dashboard";
import { getCatalog } from "@/lib/catalog";
import { previewsOf } from "@/lib/previews";

export const revalidate = 300;
export const metadata: Metadata = { title: "Campaign" };

export default async function Campaign() {
  return <Dashboard previews={previewsOf(await getCatalog())} />;
}
