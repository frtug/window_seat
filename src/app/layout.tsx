import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/overpass";
import "./globals.css";
import { SITE_URL } from "@/lib/site";
import { Providers } from "./providers";

const description = "A memory game in seven rides, from a bicycle to an airplane. Watch the view, then say what really passed.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Window seat, a memory game", template: "%s | Window seat" },
  description,
  openGraph: { title: "Window seat", description, type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#f7bf1e" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
        <Analytics />
      </body>
    </html>
  );
}
