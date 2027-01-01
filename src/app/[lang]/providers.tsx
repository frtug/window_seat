"use client";

import { InternationalizationProvider } from "@astryxdesign/core/i18n";
import { LinkProvider } from "@astryxdesign/core/Link";
import { Theme } from "@astryxdesign/core/theme";
import type { ReactNode } from "react";
import { Link } from "@/components/Link";
import { LANGUAGES } from "@/i18n/languages";
import { useText } from "@/i18n/TextProvider";
import { windowSeatTheme } from "@/theme/built/window-seat";

export function Providers({ children }: { children: ReactNode }) {
  const { lang, t } = useText();
  const { tag } = LANGUAGES[lang];
  // The few words Astryx says by itself. It has no Hindi or Indonesian, so they come from our own texts.
  const words = {
    "@astryx.keyboardHint.toNavigate": t.toNavigate,
    "@astryx.kbd.key.left": t.leftArrow,
    "@astryx.kbd.key.right": t.rightArrow,
    "@astryx.kbd.key.up": t.upArrow,
    "@astryx.kbd.key.down": t.downArrow,
  };
  return (
    <InternationalizationProvider locale={tag} overrides={{ [tag]: words }}>
      <Theme theme={windowSeatTheme} mode="light">
        <LinkProvider component={Link}>{children}</LinkProvider>
      </Theme>
    </InternationalizationProvider>
  );
}
