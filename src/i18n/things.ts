import type { Catalog } from "../game/types";
import type { Things } from "./en";

/** The order of the colours in every list in Things.colors. */
export const COLORS = ["red", "blue", "yellow", "purple", "brown", "white", "black"];

/** The name of a picture, such as "Bicicleta roja". Undefined for pictures nobody has translated. */
export function nameOf({ colors, names }: Things, tag: string, item: string, color: string): string | undefined {
  const index = COLORS.indexOf(color);
  let complete = index >= 0 && item in names;
  const name = names[item]?.replace(/\{(\w+)\}/g, (_, form: string) => {
    const word = colors[form]?.split(" ")[index];
    if (!word) complete = false;
    return word ?? "";
  });
  return complete && name ? name.charAt(0).toLocaleUpperCase(tag) + name.slice(1) : undefined;
}

/** The same pictures with names in another language. A picture without a translation keeps its English name. */
export const renameThings = (catalog: Catalog, things: Things, tag: string): Catalog => ({
  ...catalog,
  items: catalog.items.map((item) => ({
    ...item,
    variants: item.variants.map((variant) => ({ ...variant, label: nameOf(things, tag, item.id, variant.id) ?? variant.label })),
  })),
});
