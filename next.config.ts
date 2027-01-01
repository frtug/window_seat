import type { NextConfig } from "next";
import { LANGS } from "./src/i18n/languages";

const others = LANGS.filter((lang) => lang !== "en").join("|");

const config: NextConfig = {
  reactStrictMode: true,
  // English has no prefix: /campaign shows app/[lang]/campaign with lang = en. Old links keep working.
  rewrites: async () => ({
    beforeFiles: [],
    afterFiles: [
      { source: "/", destination: "/en" },
      { source: `/:path((?!(?:en|${others})(?:/|$)|api/|_).*)`, destination: "/en/:path" },
    ],
    fallback: [],
  }),
  // One address for each page. The share pictures of English pages do live under /en.
  redirects: async () => [
    { source: "/en", destination: "/", permanent: true },
    { source: "/en/:path((?!.*opengraph-image).*)", destination: "/:path", permanent: true },
  ],
};

export default config;
