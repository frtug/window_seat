import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { CALLS } from "../game/bingo.ts";
import type { Catalog } from "../game/types.ts";
import { type Lang, LANGS, LANGUAGES, langFor, pathIn } from "./languages.ts";
import { TEXT } from "./text.ts";
import { COLORS, nameOf } from "./things.ts";

const catalog: Catalog = JSON.parse(readFileSync("public/assets/catalog.json", "utf8"));

/** Every text with the path to it: "rides.bus.1" */
const textsIn = (value: unknown, path = ""): [string, string][] =>
  typeof value === "string" ? [[path, value]] : Object.entries(value as object).flatMap(([key, inner]) => textsIn(inner, path ? `${path}.${key}` : key));

/** {color} is the English way to name the thing that really passed, other languages use {thing}. */
const slots = (text: string) => [...new Set(text.match(/\{\w+\}/g) ?? [])].map((slot) => slot.replace("color", "thing")).sort();

const english = new Map(textsIn({ ui: TEXT.en.ui, pages: TEXT.en.pages }));

for (const lang of LANGS.filter((code) => code !== "en") as Lang[]) {
  const { ui, pages, things } = TEXT[lang];

  test(`${lang}: has every text, with the same values to fill in`, () => {
    const texts = new Map(textsIn({ ui, pages }));
    assert.deepEqual([...texts.keys()].sort(), [...english.keys()].sort());
    for (const [path, text] of texts) {
      assert.ok(text.trim(), `${path} is empty`);
      assert.deepEqual(slots(text), slots(english.get(path)!), path);
    }
  });

  test(`${lang}: has four different bingo calls for every ride`, () => {
    for (const calls of Object.values(ui.bingos)) {
      assert.equal(calls.length, CALLS);
      assert.equal(new Set(calls).size, CALLS);
    }
  });

  test(`${lang}: names every picture, and no two pictures the same`, () => {
    const names = catalog.items.flatMap((item) => item.variants.map((variant) => nameOf(things!, LANGUAGES[lang].tag, item.id, variant.id) ?? `${item.id} ${variant.id} is missing`));
    assert.deepEqual(names.filter((name) => name.endsWith("is missing") || name.includes("{")), []);
    assert.deepEqual(names.filter((name, n) => names.indexOf(name) !== n), []);
    for (const words of Object.values(things!.colors)) assert.equal(words.split(" ").length, COLORS.length);
  });
}

test("a browser gets the language that fits it", () => {
  const wanted = { "pt-BR": "pt", "zh-CN": "zh", "zh-TW": "zh-hant", "zh-Hant-HK": "zh-hant", "de-AT": "de", EN: "en", "sv-SE": undefined };
  for (const [tag, lang] of Object.entries(wanted)) assert.equal(langFor(tag), lang);
});

test("only English has no prefix", () => {
  assert.equal(pathIn("en", "/campaign"), "/campaign");
  assert.equal(pathIn("es", "/"), "/es");
  assert.equal(pathIn("zh-hant", "/campaign"), "/zh-hant/campaign");
});
