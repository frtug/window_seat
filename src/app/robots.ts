import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/** Everyone may read the site, search engines and AI assistants alike. Shared badges and lobbies ask not to be listed themselves. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: `${SITE_URL}/sitemap.xml` };
}
