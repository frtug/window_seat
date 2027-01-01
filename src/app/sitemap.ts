import type { MetadataRoute } from "next";
import { LEVELS } from "@/game/levels";
import { LANGS, LANGUAGES, pathIn } from "@/i18n/languages";
import { ONLINE } from "@/lib/online-server";
import { SITE_UPDATED, SITE_URL } from "@/lib/site";

/** Every page in every language, each with links to the others. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/how-to-play", "/campaign", ...(ONLINE ? ["/online"] : []), ...LEVELS.map((level) => `/ride/${level.vehicle}`)];
  return pages.flatMap((path) => {
    const languages = {
      ...Object.fromEntries(LANGS.map((lang) => [LANGUAGES[lang].tag, `${SITE_URL}${pathIn(lang, path)}`])),
      "x-default": `${SITE_URL}${path}`,
    };
    return LANGS.map((lang) => ({
      url: `${SITE_URL}${pathIn(lang, path)}`,
      lastModified: SITE_UPDATED,
      priority: path === "/" ? 1 : path.startsWith("/ride/") ? 0.6 : 0.8,
      alternates: { languages },
    }));
  });
}
