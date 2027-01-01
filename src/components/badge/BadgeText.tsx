"use client";

import { Button } from "@astryxdesign/core/Button";
import type { Badge } from "@/game/badge";
import { badgesOf, useProgress } from "@/lib/progress";
import { SITE_URL } from "@/lib/site";
import { useShare } from "@/lib/use-share";
import styles from "./Badge.module.css";

/** The player sees how to share the badge. Everyone else sees an invitation to play. */
export function BadgeText({ badge }: { badge: Badge }) {
  const mine = badgesOf(useProgress()).some((b) => b.code === badge.code);
  const url = `${SITE_URL}/badge/${badge.code}`;
  const { canShare, share, copy, status } = useShare(
    url,
    `I cleared every ride in Window Seat with ${badge.total} of ${badge.stars.length * 3} stars. Can you beat that?`,
  );

  if (!mine) {
    return (
      <div className={styles.text}>
        <h1>Can you beat this?</h1>
        <p>Watch the view for 30 seconds, then say what really passed. Seven rides, each faster than the last.</p>
        <Button size="lg" variant="primary" label="Play Window Seat" href="/" />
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
