/** Where the game lives. Shared links always point here, also from a preview build. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://memory.cabon.in").replace(/\/$/, "");
