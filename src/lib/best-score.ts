// Saved in this browser only. Swap these two functions for API calls to add accounts or a leaderboard.
const key = (levelId: number) => `window-seat:best:${levelId}`;

export function loadBest(levelId: number): number | null {
  try {
    const saved = localStorage.getItem(key(levelId));
    return saved === null ? null : Number(saved);
  } catch {
    return null;
  }
}

export function saveBest(levelId: number, points: number) {
  try {
    localStorage.setItem(key(levelId), String(points));
  } catch {
    // Storage can be blocked. The game still works without it.
  }
}
