import type { Question } from "@/game/types";
import { formatTime } from "./format-time";

/** What really happened, after the player has answered. */
export function explain(question: Question) {
  if (question.passedAt !== undefined) return `It passed at ${formatTime(question.passedAt)}`;
  return question.seenAs ? `It was ${question.seenAs}` : "It never passed";
}
