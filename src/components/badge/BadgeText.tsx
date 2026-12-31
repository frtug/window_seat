"use client";

import { Button } from "@astryxdesign/core/Button";
import { useEffect, useState } from "react";
import type { Badge } from "@/game/badge";
import { badgeOf, useProgress } from "@/lib/progress";
import { SITE_URL } from "@/lib/site";
import styles from "./Badge.module.css";

/** The player sees how to share the badge. Everyone else sees an invitation to play. */
export function BadgeText({ badge }: { badge: Badge }) {
  const mine = badgeOf(useProgress())?.code === badge.code;
  const [canShare, setCanShare] = useState(false);
  const [status, setStatus] = useState("");
  const url = `${SITE_URL}/badge/${badge.code}`;

  useEffect(() => setCanShare(typeof navigator.share === "function"), []);

  async function share() {
    try {
      await navigator.share({
        title: "Window seat",
        text: `I cleared all six rides in Window seat with ${badge.total} of ${badge.stars.length * 3} stars. Can you beat that?`,
        url,
      });
    } catch (error) {
      // Closing the share sheet is not a problem.
      if (!(error instanceof DOMException && error.name === "AbortError")) await copy();
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus("Link copied.");
    } catch {
      setStatus("Could not copy it. Select the link and copy it yourself.");
    }
  }

  if (!mine) {
    return (
      <div className={styles.text}>
        <h1>Can you beat this?</h1>
        <p>Watch the view for 30 seconds, then say what really passed. Six rides, each faster than the last.</p>
        <Button size="lg" variant="primary" label="Play Window seat" href="/" />
      </div>
    );
  }
  return (
    <div className={styles.text}>
      <h1>You earned this</h1>
      <p>Anyone with the link can see your badge and play for their own.</p>
      <input className={styles.link} readOnly value={url} aria-label="Link to your badge" onFocus={(event) => event.target.select()} />
      <div className={styles.actions}>
        {canShare && <Button size="lg" variant="primary" label="Share my badge" onClick={share} />}
        <Button size="lg" variant={canShare ? "secondary" : "primary"} label="Copy link" onClick={copy} />
        <Button size="lg" variant="secondary" label="All stages" href="/campaign" />
      </div>
      <p role="status" className={styles.status}>{status}</p>
    </div>
  );
}
