import { Dashboard } from "@/components/dashboard/Dashboard";
import { getCatalog } from "@/lib/catalog";
import { previewsOf } from "@/lib/previews";

export const revalidate = 300;

export default async function Home() {
  return <Dashboard previews={previewsOf(await getCatalog())} />;
}
