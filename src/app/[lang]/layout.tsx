import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/bricolage-grotesque/wdth.css";
import "@fontsource-variable/instrument-sans";
// For the letters the two fonts above do not have. A browser only loads the parts a page needs.
import "@fontsource-variable/noto-sans/wdth.css";
import "@fontsource-variable/noto-sans-arabic/wdth.css";
import "@fontsource-variable/noto-sans-devanagari/wdth.css";
import "../globals.css";
import { isRtl, LANGS, LANGUAGES } from "@/i18n/languages";
import { getText, openGraph } from "@/i18n/server";
import { TextProvider } from "@/i18n/TextProvider";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { Providers } from "./providers";

export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

export async function generateMetadata(): Promise<Metadata> {
  const { lang, pages } = await getText();
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: pages.title, template: `%s | ${SITE_NAME}` },
    description: pages.description,
    applicationName: SITE_NAME,
    category: "game",
    keywords: pages.keywords,
    openGraph: openGraph(lang),
    twitter: { card: "summary_large_image" },
    appleWebApp: { title: SITE_NAME },
    verification: { google: process.env.GOOGLE_SITE_VERIFICATION, other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : {} },
  };
}

export const viewport: Viewport = { themeColor: "#0a1c18" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { lang, t } = await getText();
  return (
    <html lang={LANGUAGES[lang].tag} dir={isRtl(lang) ? "rtl" : "ltr"}>
      <body>
        <TextProvider lang={lang} ui={t}>
          <Providers>{children}</Providers>
        </TextProvider>
        <Analytics />
      </body>
    </html>
  );
}
