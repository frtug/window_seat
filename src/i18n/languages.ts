/** Every language of the game. The key is also its web address: /es/campaign. English has no prefix. */
export const LANGUAGES = {
  en: { name: "English", tag: "en", og: "en_US", invite: "Play in English" },
  es: { name: "Español", tag: "es", og: "es_ES", invite: "Jugar en español" },
  pt: { name: "Português", tag: "pt", og: "pt_BR", invite: "Jogar em português" },
  fr: { name: "Français", tag: "fr", og: "fr_FR", invite: "Jouer en français" },
  de: { name: "Deutsch", tag: "de", og: "de_DE", invite: "Auf Deutsch spielen" },
  it: { name: "Italiano", tag: "it", og: "it_IT", invite: "Gioca in italiano" },
  ru: { name: "Русский", tag: "ru", og: "ru_RU", invite: "Играть на русском" },
  tr: { name: "Türkçe", tag: "tr", og: "tr_TR", invite: "Türkçe oyna" },
  ar: { name: "العربية", tag: "ar", og: "ar_AR", invite: "العب بالعربية" },
  hi: { name: "हिन्दी", tag: "hi", og: "hi_IN", invite: "हिन्दी में खेलें" },
  id: { name: "Bahasa Indonesia", tag: "id", og: "id_ID", invite: "Main dalam Bahasa Indonesia" },
  zh: { name: "简体中文", tag: "zh-Hans", og: "zh_CN", invite: "用中文玩" },
  "zh-hant": { name: "繁體中文", tag: "zh-Hant", og: "zh_TW", invite: "用中文玩" },
  ja: { name: "日本語", tag: "ja", og: "ja_JP", invite: "日本語で遊ぶ" },
  ko: { name: "한국어", tag: "ko", og: "ko_KR", invite: "한국어로 플레이" },
} as const;

export type Lang = keyof typeof LANGUAGES;
export const LANGS = Object.keys(LANGUAGES) as [Lang, ...Lang[]];
export const isLang = (value: string): value is Lang => Object.hasOwn(LANGUAGES, value);
export const isRtl = (lang: Lang) => lang === "ar";

/** The address of a page in a language: "/campaign" is "/es/campaign" in Spanish. */
export const pathIn = (lang: Lang, path: string) => (lang === "en" ? path : path === "/" ? `/${lang}` : `/${lang}${path}`);

/** The language of the game that fits what a browser asks for, such as "pt-BR" or "zh-TW". */
export function langFor(wanted: string): Lang | undefined {
  const tag = wanted.toLowerCase();
  if (/^zh-(hant|tw|hk|mo)/.test(tag)) return "zh-hant";
  const first = tag.split("-")[0]!;
  return isLang(first) ? first : undefined;
}
