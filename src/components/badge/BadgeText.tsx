"use client";

import { Button } from "@astryxdesign/core/Button";
import type { Badge } from "@/game/badge";
import { pathIn } from "@/i18n/languages";
import { fill } from "@/i18n/talk";
import { useText } from "@/i18n/TextProvider";
import { badgesOf, useProgress } from "@/lib/progress";
import { SITE_URL } from "@/lib/site";
import { useShare } from "@/lib/use-share";
import styles from "./Badge.module.css";

/** The player sees how to share the badge. Everyone else sees an invitation to play. */
export function BadgeText({ badge }: { badge: Badge }) {
  const { t, lang } = useText();
  const mine = badgesOf(useProgress()).some((b) => b.code === badge.code);
  const url = `${SITE_URL}${pathIn(lang, `/badge/${badge.code}`)}`;
  const { canShare, share, copy, status } = useShare(
    url,
    fill(t.shareBadgeText, { n: badge.total, max: badge.stars.length * 3 }),
  );

  if (!mine) {
    return (
      <div className={styles.text}>
        <h1>{t.canYouBeat}</h1>
        <p>{t.canYouBeatBadge}</p>
        <Button size="lg" variant="primary" label={t.playGame} href="/" />
      </div>
    );
  }
  return (
    <div className={styles.text}>
      <h1>{t.youEarned}</h1>
      <p>{t.youEarnedLine}</p>
      <input className={styles.link} readOnly value={url} aria-label={t.badgeLink} onFocus={(event) => event.target.select()} />
      <div className={styles.actions}>
        {canShare && <Button size="lg" variant="primary" label={t.shareBadge} onClick={share} />}
        <Button size="lg" variant={canShare ? "secondary" : "primary"} label={t.copyLink} onClick={copy} />
        <Button size="lg" variant="secondary" label={t.allStages} href="/campaign" />
      </div>
      <p role="status" className={styles.status}>{status}</p>
    </div>
  );
}
