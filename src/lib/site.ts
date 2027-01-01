/** Where the game lives. Shared links always point here, also from a preview build. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://memory.cabon.in").replace(/\/$/, "");
export const SITE_NAME = "Window Seat";
/** Change this when the pages change, so search engines look again. */
export const SITE_UPDATED = "2027-01-02";
