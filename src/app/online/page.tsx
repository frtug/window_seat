import type { Metadata } from "next";
import { Online } from "@/components/online/Online";
import { ONLINE } from "@/lib/online-server";

export const revalidate = 300;
export const metadata: Metadata = { title: "Play online" };

export default function OnlinePage() {
  return <Online isOpen={ONLINE} />;
}
