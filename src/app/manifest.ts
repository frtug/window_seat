import type { MetadataRoute } from "next";
import { pages } from "@/i18n/en";
import { SITE_NAME } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME}: a memory game`,
    short_name: SITE_NAME,
    description: pages.description,
    start_url: "/",
    display: "standalone",
    background_color: "#0a1c18",
    theme_color: "#0a1c18",
    categories: ["games", "puzzle", "entertainment"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
