import { pages as enPages, type Pages, type Things, ui as enUi, type Ui } from "./en.ts";
import * as ar from "./ar.ts";
import * as de from "./de.ts";
import * as es from "./es.ts";
import * as fr from "./fr.ts";
import * as hi from "./hi.ts";
import * as id from "./id.ts";
import * as it from "./it.ts";
import * as ja from "./ja.ts";
import * as ko from "./ko.ts";
import type { Lang } from "./languages";
import * as pt from "./pt.ts";
import * as ru from "./ru.ts";
import { talk } from "./talk.ts";
import * as tr from "./tr.ts";
import * as zhHant from "./zh-hant.ts";
import * as zh from "./zh.ts";

/** All texts in all languages. Only for the server: the browser gets the one it needs from the layout. */
export const TEXT: Record<Lang, { ui: Ui; pages: Pages; things?: Things }> = {
  en: { ui: enUi, pages: enPages },
  es, pt, fr, de, it, ru, tr, ar, hi, id, zh, "zh-hant": zhHant, ja, ko,
};

export const textIn = (lang: Lang) => ({ ...talk(lang, TEXT[lang].ui), pages: TEXT[lang].pages });
