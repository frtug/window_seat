"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { onlineLevel, type Phase, phaseAt } from "@/game/online";
import type { Level } from "@/game/types";
import type { OnlineState } from "@/lib/online-server";

const PLAYER_KEY = "window-seat:online-player";
const LOBBY_POLL_MS = 1500;

type Round = NonNullable<OnlineState["round"]>;

class OnlineError extends Error {
  constructor(readonly status: number) {
    super(`Online play answered ${status}`);
  }
}

async function ask<T>(body: Record<string, unknown>): Promise<T> {
  const response = await fetch("/api/online", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(9000),
  });
  if (!response.ok) throw new OnlineError(response.status);
  return (await response.json()) as T;
}

/** Remembered for this tab, so reloading the page during a match brings the player back. */
const remember = (player: string | null) => {
  try {
    if (player) sessionStorage.setItem(PLAYER_KEY, player);
    else sessionStorage.removeItem(PLAYER_KEY);
  } catch {
    // Without storage a reload leaves the match.
  }
};
const remembered = () => {
  try {
    return sessionStorage.getItem(PLAYER_KEY);
  } catch {
    return null;
  }
};

export interface Match {
  state: OnlineState;
  round?: Round;
  level?: Level;
  phase?: Phase; // empty while waiting in the queue
}

export function useOnline() {
  const player = useRef<string | null>(null);
  const offset = useRef<number | undefined>(undefined); // server clock minus this device's clock
  const [state, setState] = useState<OnlineState | null>(null);
  const [round, setRound] = useState<Round>();
  const [now, setNow] = useState(0);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string>();

  const serverNow = useCallback(() => Date.now() + (offset.current ?? 0), []);

  const forget = useCallback(() => {
    player.current = null;
    remember(null);
    setState(null);
    setRound(undefined);
  }, []);

  /** Asks the server for something and takes over the state it sends back. */
  const sync = useCallback(
    async (request: { action: "join" | "start" } | { action: "lobby"; code?: string } | { action: "state"; round: boolean }) => {
      const id = player.current;
      if (!id) return;
      const sent = Date.now();
      const next = await ask<OnlineState | null>({ ...request, player: id });
      if (player.current !== id) return; // left in the meantime
      if (!next) {
        forget();
        setError("You lost your place. Join again to get a new one.");
        return;
      }
      const received = Date.now();
      // Half of the travel time is a fair guess for when the server read its clock.
      offset.current = next.now - (sent + received) / 2;
      setNow(serverNow());
      setState(next);
      if (next.round) setRound(next.round);
      setError(undefined);
    },
    [forget, serverNow],
  );

  const enter = useCallback(async (request: { action: "join" } | { action: "lobby"; code?: string }) => {
    setJoining(true);
    setError(undefined);
    setState(null);
    setRound(undefined);
    player.current = crypto.randomUUID();
    remember(player.current);
    try {
      await sync(request);
    } catch (error) {
      forget();
      setError(
        error instanceof OnlineError && error.status === 501
          ? "Private lobbies aren't open yet. Public matches are."
          : "Could not reach the other players. Check your connection and try again.",
      );
    }
    setJoining(false);
  }, [forget, sync]);

  const join = useCallback(() => enter({ action: "join" }), [enter]);
  /** Opens a new private lobby, or joins the one with this code. */
  const joinLobby = useCallback((code?: string) => enter({ action: "lobby", code }), [enter]);
  const start = useCallback(
    () => sync({ action: "start" }).catch(() => setError("The ride did not start. Try again.")),
    [sync],
  );

  const isWaiting = state !== null && state.startsAt === null;

  const leave = useCallback(() => {
    const id = player.current;
    // A beacon still arrives when the page is closing.
    if (id) navigator.sendBeacon("/api/online", new Blob([JSON.stringify({ action: "leave", player: id })], { type: "application/json" }));
    forget();
  }, [forget]);

  // Come back to a running match after a reload.
  useEffect(() => {
    player.current = remembered();
    if (player.current) sync({ action: "state", round: true }).catch(() => forget());
  }, [sync, forget]);

  // Closing the page or going to another one gives up the place in the queue.
  useEffect(() => {
    if (!isWaiting) return;
    window.addEventListener("pagehide", leave);
    return () => window.removeEventListener("pagehide", leave);
  }, [isWaiting, leave]);
  const waiting = useRef(false);
  useEffect(() => {
    waiting.current = isWaiting;
  }, [isWaiting]);
  useEffect(
    () => () => {
      if (waiting.current) leave();
    },
    [leave],
  );

  // The clock that moves the match along.
  const inMatch = state !== null;
  useEffect(() => {
    if (!inMatch) return;
    const timer = setInterval(() => setNow(serverNow()), 100);
    return () => clearInterval(timer);
  }, [inMatch, serverNow]);

  const level = round && onlineLevel(round.vehicle);
  const phase = level && state?.startsAt ? phaseAt(level, (now - state.startsAt) / 1000) : undefined;

  // The queue and a missing ride: ask again and again. After that: only when a question closes.
  const needsRound = state !== null && !phase;
  useEffect(() => {
    if (!needsRound) return;
    const timer = setInterval(() => {
      sync({ action: "state", round: true }).catch(() => setError("The connection is slow. Still trying."));
    }, LOBBY_POLL_MS);
    return () => clearInterval(timer);
  }, [needsRound, sync]);

  const closed = phase?.name === "over" ? level!.questionCount : phase?.name === "reveal" ? phase.index + 1 : phase?.name === "question" ? phase.index : 0;
  const known = state?.truths.length ?? 0;
  useEffect(() => {
    if (closed <= known) return;
    const ask = () => sync({ action: "state", round: false }).catch(() => setError("The connection is slow. Still trying."));
    const first = setTimeout(ask, 250);
    const again = setInterval(ask, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(again);
    };
  }, [closed, known, sync]);
  // Late answers of others can still arrive just after the last question closes.
  useEffect(() => {
    if (phase?.name !== "over") return;
    remember(null);
    const timer = setTimeout(() => sync({ action: "state", round: false }).catch(() => {}), 300);
    return () => clearTimeout(timer);
  }, [phase?.name, sync]);

  const answer = useCallback(
    (question: number, value: boolean) => ask<{ correct: boolean; points: number } | null>({ action: "answer", player: player.current, question, value }),
    [],
  );

  const match: Match | undefined = state ? { state, round, level, phase } : undefined;
  return { match, now, serverNow, joining, error, join, joinLobby, start, leave, answer };
}
