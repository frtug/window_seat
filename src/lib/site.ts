/** Where the game lives. Shared links always point here, also from a preview build. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://memory.cabon.in").replace(/\/$/, "");
export const SITE_NAME = "Window Seat";
export const SITE_DESCRIPTION =
  "Window Seat is a free memory game you play in your browser. Watch the view for 30 seconds from a bicycle, a ship or a bullet train, then say what really passed.";
/** Change this when the pages change, so search engines look again. */
export const SITE_UPDATED = "2027-01-01";
