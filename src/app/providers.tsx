"use client";

import { LinkProvider } from "@astryxdesign/core/Link";
import { Theme } from "@astryxdesign/core/theme";
import Link from "next/link";
import type { ReactNode } from "react";
import { windowSeatTheme } from "@/theme/built/window-seat";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <Theme theme={windowSeatTheme} mode="light">
      <LinkProvider component={Link}>{children}</LinkProvider>
    </Theme>
  );
}
