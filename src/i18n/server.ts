import "server-only";
import type { Metadata } from "next";
import { lang as rootLang } from "next/root-params";
import { notFound } from "next/navigation";
import { SITE_NAME } from "@/lib/site";
import { isLang, type Lang, LANGS, LANGUAGES, pathIn } from "./languages";
import { textIn } from "./text";

/** The language of the page being made, with its texts. */
export async function getText() {
  const lang = await rootLang();
  if (!lang || !isLang(lang)) notFound();
  return textIn(lang);
}

/** Tells search engines where the same page is in every language. */
export const languagesOf = (path: string): Record<string, string> => ({
  ...Object.fromEntries(LANGS.map((lang) => [LANGUAGES[lang].tag, pathIn(lang, path)])),
  "x-default": path,
});

export const openGraph = (lang: Lang, more: Metadata["openGraph"] = {}): Metadata["openGraph"] => ({
  type: "website", siteName: SITE_NAME, locale: LANGUAGES[lang].og, ...more,
});

export const pageMeta = (lang: Lang, path: string, title: string, description: string): Metadata => ({
  title,
  description,
  alternates: { canonical: pathIn(lang, path), languages: languagesOf(path) },
});
