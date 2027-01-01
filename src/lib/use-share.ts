"use client";

import { fill } from "@/i18n/talk";
import { useText } from "@/i18n/TextProvider";
import { useEffect, useState } from "react";

/** Opens the phone's share sheet where there is one, and copies the link everywhere else. */
export function useShare(url: string, text: string) {
  const { t } = useText();
  const [canShare, setCanShare] = useState(false);
  const [status, setStatus] = useState("");
  useEffect(() => setCanShare(typeof navigator.share === "function"), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus(t.linkCopied);
    } catch {
      setStatus(fill(t.copyFailed, { url }));
    }
  }

  async function share() {
    if (!canShare) return copy();
    try {
      await navigator.share({ title: "Window Seat", text, url });
    } catch (error) {
      // Closing the share sheet is not a problem.
      if (!(error instanceof DOMException && error.name === "AbortError")) await copy();
    }
  }

  return { canShare, share, copy, status };
}
