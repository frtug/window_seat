import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { createRound } from "./engine.ts";
import { LEVELS } from "./levels.ts";
import { ANSWER_SECONDS, BOARDING_SECONDS, onlineLevel, onlinePoints, phaseAt, QUESTIONS, questionOpens, randomNames, ranked } from "./online.ts";
import type { Catalog } from "./types.ts";

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

async function openQueue() {
  const db = new PGlite();
  await db.exec("create role anon; create role authenticated; create role service_role;");
  await db.exec(await readFile(new URL("../../supabase/migrations/20261231120000_online_play.sql", import.meta.url), "utf8"));
  const call = async (sql: string, values: unknown[]) => (await db.query<{ r: any }>(`select ${sql} as r`, values)).rows[0]?.r;
  return {
    db,
    join: (n: number) => call("online_join($1, $2, 'bus', 42)", [id(n), randomNames(5)]),
    state: (n: number) => call("online_state($1)", [id(n)]),
    leave: (n: number) => call("online_leave($1)", [id(n)]),
    answer: (n: number, q: number, points: number) => call("online_answer($1, $2, $3, $4, 900)", [id(n), q, points > 0, points]),
    minuteIsOver: () => db.exec("update online_matches set closes_at = clock_timestamp() where starts_at is null"),
  };
}

test("the queue: five players start at once, the sixth waits for the next ride", async () => {
  const q = await openQueue();
  for (let n = 1; n <= 4; n++) assert.equal((await q.join(n)).startsAt, null);
  const fifth = await q.join(5);
  assert.ok(fifth.startsAt);
  assert.deepEqual(fifth.players.map((p: any) => p.seat), [0, 1, 2, 3, 4]);
  assert.equal(new Set(fifth.players.map((p: any) => p.name)).size, 5);
  const sixth = await q.join(6);
  assert.equal(sixth.startsAt, null);
  assert.equal(sixth.players.length, 1);
});

test("the queue: two players start after a minute, one player waits on", async () => {
  const q = await openQueue();
  await q.join(1);
  await q.minuteIsOver();
  const alone = await q.state(1);
  assert.equal(alone.startsAt, null);
  assert.ok(alone.closesAt - alone.now > 55_000);
  await q.join(2);
  await q.minuteIsOver();
  assert.ok((await q.state(1)).startsAt);
  assert.equal((await q.state(2)).players.length, 2);
});

test("the queue: leaving or closing the page frees the seat", async () => {
  const q = await openQueue();
  await q.join(1);
  await q.join(2);
  await q.leave(1);
  assert.equal(await q.state(1), null);
  assert.equal((await q.join(3)).me, 0);
  await q.db.exec(`update online_players set seen_at = seen_at - interval '1 minute' where id = '${id(3)}'`);
  assert.equal((await q.state(2)).players.length, 1);
});

test("only the first answer counts", async () => {
  const q = await openQueue();
  await q.join(1);
  assert.equal(await q.answer(1, 0, 140), true);
  assert.equal(await q.answer(1, 0, 150), false);
  assert.equal((await q.state(1)).players[0].points, 140);
});

test("browsers cannot reach the online tables or functions", async () => {
  const q = await openQueue();
  for (const role of ["anon", "authenticated"]) {
    await q.db.exec(`set role ${role}`);
    await assert.rejects(q.join(1), /permission denied/);
    await assert.rejects(q.db.query("select * from public.online_matches"), /permission denied/);
    await q.db.exec("reset role");
  }
});

test("the timetable", () => {
  const level = onlineLevel("train");
  assert.equal(phaseAt(level, 0).name, "boarding");
  assert.equal(phaseAt(level, BOARDING_SECONDS).name, "ride");
  for (let n = 0; n < QUESTIONS; n++) {
    assert.deepEqual(phaseAt(level, questionOpens(level, n)), { name: "question", index: n, left: ANSWER_SECONDS });
    assert.equal(phaseAt(level, questionOpens(level, n) + ANSWER_SECONDS).name, "reveal");
  }
  assert.equal(phaseAt(level, questionOpens(level, QUESTIONS)).name, "over");
});

test("points and ranking", () => {
  assert.equal(onlinePoints(true, 0), 150);
  assert.equal(onlinePoints(true, 7000), 100);
  assert.equal(onlinePoints(false, 0), -50);
  const player = (seat: number, points: number, correct: number, ms: number) => ({ seat, name: "", points, correct, ms });
  assert.deepEqual(ranked([player(0, 100, 1, 5), player(1, 300, 2, 9), player(2, 300, 2, 4)]).map((p) => p.seat), [2, 1, 0]);
});

test("every online ride has eight questions", async () => {
  const catalog = JSON.parse(await readFile(new URL("../../public/assets/catalog.json", import.meta.url), "utf8")) as Catalog;
  for (const { vehicle } of LEVELS)
    for (let seed = 0; seed < 300; seed++) assert.equal(createRound(catalog, onlineLevel(vehicle), seed).questions.length, QUESTIONS);
});
