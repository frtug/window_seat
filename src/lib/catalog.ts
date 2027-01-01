import "server-only";
import { z } from "zod";
import localCatalog from "../../public/assets/catalog.json";
import { createRound } from "@/game/engine";
import { LEVELS } from "@/game/levels";
import { type Lang, LANGUAGES } from "@/i18n/languages";
import { TEXT } from "@/i18n/text";
import { renameThings } from "@/i18n/things";
import type { Catalog } from "@/game/types";

/** How long a catalog from S3 or an API is reused before it is fetched again. */
const REFRESH_SECONDS = 300;

const size = z.number().positive();
const catalogSchema = z.object({
  version: z.literal(1),
  items: z.array(
    z.object({
      id: z.string().min(1),
      lane: z.enum(["sky", "mid", "near"]),
      width: size,
      height: size,
      baseline: z.number().default(0),
      variants: z
        .array(z.object({ id: z.string().min(1), label: z.string().min(1), src: z.string().min(1) }))
        .min(1),
    }),
  ),
  scenes: z.array(
    z.object({
      id: z.string().min(1),
      items: z.array(z.string().min(1)).optional(),
      layers: z.array(
        z.object({
          src: z.string().min(1),
          width: size,
          speed: z.number().min(0),
          front: z.boolean().default(false),
        }),
      ),
    }),
  ),
});

/** Turns relative picture paths into full ones. Full URLs (e.g. signed S3 links) pass through. */
function withBase(catalog: Catalog, base: string): Catalog {
  const root = base.endsWith("/") ? base : `${base}/`;
  const resolve = (src: string) => (/^(https?:)?\//.test(src) ? src : root + src);
  return {
    ...catalog,
    items: catalog.items.map((item) => ({
      ...item,
      variants: item.variants.map((v) => ({ ...v, src: resolve(v.src) })),
    })),
    scenes: catalog.scenes.map((scene) => ({
      ...scene,
      layers: scene.layers.map((l) => ({ ...l, src: resolve(l.src) })),
    })),
  };
}

async function fetchCatalog(url: string): Promise<Catalog> {
  const key = process.env.CATALOG_API_KEY;
  const response = await fetch(url, {
    headers: key ? { Authorization: `Bearer ${key}` } : {},
    signal: AbortSignal.timeout(8000),
    next: { revalidate: REFRESH_SECONDS },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const catalog = catalogSchema.parse(await response.json());
  // Throws if a level has no scenery or too few items, so the built-in pictures are used instead.
  for (const level of LEVELS) createRound(catalog, level, 1);
  return withBase(catalog, process.env.ASSET_BASE_URL || new URL(".", url).href);
}

/** The only place that knows where pictures come from: S3 or an API if set, else public/assets. Their names are in this language. */
export async function getCatalog(lang: Lang): Promise<Catalog> {
  const catalog = await loadCatalog();
  const { things } = TEXT[lang];
  return things ? renameThings(catalog, things, LANGUAGES[lang].tag) : catalog;
}

async function loadCatalog(): Promise<Catalog> {
  const url = process.env.CATALOG_URL;
  if (url) {
    try {
      return await fetchCatalog(url);
    } catch (error) {
      console.error("Could not load CATALOG_URL, using the built-in pictures instead.", error);
    }
  }
  return withBase(catalogSchema.parse(localCatalog), "/assets");
}
