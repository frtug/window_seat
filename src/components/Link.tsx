"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";
import { pathIn } from "@/i18n/languages";
import { useText } from "@/i18n/TextProvider";

/** A link that stays in the language of the page: "/campaign" leads to "/es/campaign" on a Spanish page. */
export function Link({ href, ...rest }: ComponentProps<typeof NextLink>) {
  const { lang } = useText();
  return <NextLink href={typeof href === "string" && href.startsWith("/") ? pathIn(lang, href) : href} {...rest} />;
}
