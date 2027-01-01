import "server-only";
import { randomInt } from "node:crypto";
import { createRound, newSeed, placeFor } from "@/game/engine";
import { ANSWER_SECONDS, lobbyCode, onlineLevel, onlinePoints, type OnlinePlayer, questionOpens, randomNames, randomVehicle } from "@/game/online";
import type { Scene, Sighting, Variant, Vehicle } from "@/game/types";
import type { Lang } from "@/i18n/languages";
import { textIn } from "@/i18n/text";
import { getCatalog } from "./catalog";

const URL_ = process.env.SUPABASE_URL?.replace(/\/$/, "");
const KEY = process.env.SUPABASE_SECRET_KEY;

/** Online play needs a Supabase project. Without one the rest of the game works as before. */
export const ONLINE = Boolean(URL_ && KEY);

/** A row from online_state() in the database. */
interface Ride {
  now: number;
  closesAt: number;
  startsAt: number | null;
  vehicle: string;
  seed: number;
  code?: string | null; // these two are missing until the lobby migration has run
  host?: number;
  me: number;
  players: OnlinePlayer[];
}

export interface Truth {
  passed: boolean;
  text: string;
}

/** What the browser gets. The answers follow only when a question is closed. */
export interface OnlineState {
  now: number;
  closesAt: number;
  startsAt: number | null;
  code: string | null; // set in a private lobby
  host: number; // the seat that may start a private ride
  me: number;
  players: OnlinePlayer[];
  truths: Truth[];
  round?: { vehicle: Vehicle; scene: Scene; sightings: Sighting[]; questions: Variant[] };
}

/** The database does not know this function yet: a migration has not run. */
export class NotReady extends Error {}

async function database<T>(name: string, values: Record<string, unknown>): Promise<T> {
  if (!URL_ || !KEY) throw new Error("Online play is not set up");
  const response = await fetch(`${URL_}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: KEY,
      // Older service_role keys are tokens and must be sent as one. The newer sb_secret_ keys must not.
      ...(KEY.startsWith("eyJ") && { Authorization: `Bearer ${KEY}` }),
    },
    body: JSON.stringify(values),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (response.status === 404) throw new NotReady(`${name} is missing. Run the scripts in supabase/migrations.`);
  if (!response.ok) throw new Error(`${name} failed: ${response.status} ${await response.text()}`);
  const text = await response.text();
  return (text ? JSON.parse(text) : null) as T;
}

async function describe(ride: Ride | null, withRound: boolean, lang: Lang): Promise<OnlineState | null> {
  if (!ride) return null;
  const { now, closesAt, startsAt, code = null, host = 0, me, players } = ride;
  const state: OnlineState = { now, closesAt, startsAt, code, host, me, players, truths: [] };
  if (startsAt === null) return state;
  const level = onlineLevel(ride.vehicle);
  const catalog = await getCatalog(lang);
  const { explain } = textIn(lang);
  const round = createRound(catalog, level, ride.seed);
  const seconds = (now - startsAt) / 1000;
  state.truths = round.questions
    .filter((_, n) => seconds >= questionOpens(level, n) + ANSWER_SECONDS)
    .map((question) => ({ passed: question.passed, text: explain(question) }));
  if (withRound) {
    const { scene } = placeFor(catalog, level);
    state.round = { vehicle: level.vehicle, scene, sightings: round.sightings, questions: round.questions.map((q) => q.variant) };
  }
  return state;
}

const read = (player: string) => database<Ride | null>("online_state", { p_player: player });

export const joinQueue = async (player: string, lang: Lang) =>
  describe(
    await database<Ride>("online_join", { p_player: player, p_names: randomNames(5), p_vehicle: randomVehicle(), p_seed: newSeed() }),
    true,
    lang,
  );

/** Without a code this opens a new private lobby. */
export const joinLobby = async (player: string, lang: Lang, code = lobbyCode(randomInt)) =>
  describe(
    await database<Ride>("online_lobby", {
      p_player: player, p_names: randomNames(5), p_vehicle: randomVehicle(), p_seed: newSeed(), p_code: code,
    }),
    true,
    lang,
  );

/** Only works for the host, and only with two or more players. Otherwise nothing changes. */
export const startLobby = async (player: string, lang: Lang) => describe(await database<Ride | null>("online_start", { p_player: player }), true, lang);

export const getState = async (player: string, withRound: boolean, lang: Lang) => describe(await read(player), withRound, lang);

export const leaveQueue = (player: string) => database<null>("online_leave", { p_player: player });

/** Checks the answer and the time here, so a changed browser cannot give itself points. */
export async function answerQuestion(player: string, index: number, value: boolean) {
  const ride = await read(player);
  if (!ride?.startsAt) return null;
  const level = onlineLevel(ride.vehicle);
  const ms = Math.round(ride.now - ride.startsAt - questionOpens(level, index) * 1000);
  // The browser's clock may be a little ahead, and the answer needs time to travel.
  if (ms < -500 || ms > ANSWER_SECONDS * 1000 + 700) return null;
  // The names do not matter here, so any language will do.
  const question = createRound(await getCatalog("en"), level, ride.seed).questions[index];
  if (!question) return null;
  const correct = value === question.passed;
  const spent = Math.min(ANSWER_SECONDS * 1000, Math.max(0, ms));
  const points = onlinePoints(correct, spent);
  const saved = await database<boolean>("online_answer", {
    p_player: player, p_question: index, p_correct: correct, p_points: points, p_ms: spent,
  });
  return saved ? { correct, points } : null;
}
