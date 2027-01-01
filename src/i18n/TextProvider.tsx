"use client";

import { createContext, type ReactNode, useContext, useMemo } from "react";
import type { Ui } from "./en";
import type { Lang } from "./languages";
import { type Talk, talk } from "./talk";

const TextContext = createContext<Talk | null>(null);

export function TextProvider({ lang, ui, children }: { lang: Lang; ui: Ui; children: ReactNode }) {
  return <TextContext value={useMemo(() => talk(lang, ui), [lang, ui])}>{children}</TextContext>;
}

/** The texts in the language of this page. */
export function useText(): Talk {
  const text = useContext(TextContext);
  if (!text) throw new Error("useText needs a TextProvider");
  return text;
}
