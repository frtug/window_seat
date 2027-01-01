import type { MetadataRoute } from "next";
import { LEVELS } from "@/game/levels";
import { ONLINE } from "@/lib/online-server";
import { SITE_UPDATED, SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/how-to-play", "/campaign", ...(ONLINE ? ["/online"] : []), ...LEVELS.map((level) => `/ride/${level.vehicle}`)];
  return pages.map((path) => ({ url: `${SITE_URL}${path}`, lastModified: SITE_UPDATED, priority: path === "/" ? 1 : path.startsWith("/ride/") ? 0.6 : 0.8 }));
}
