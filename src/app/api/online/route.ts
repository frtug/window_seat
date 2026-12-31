import { z } from "zod";
import { QUESTIONS } from "@/game/online";
import { answerQuestion, getState, joinQueue, leaveQueue, ONLINE } from "@/lib/online-server";

const player = z.uuid();
const Request_ = z.discriminatedUnion("action", [
  z.object({ action: z.literal("join"), player }),
  z.object({ action: z.literal("state"), player, round: z.boolean().default(false) }),
  z.object({ action: z.literal("leave"), player }),
  z.object({ action: z.literal("answer"), player, question: z.int().min(0).max(QUESTIONS - 1), value: z.boolean() }),
]);

/** Everything a player's browser can ask for in online play. */
export async function POST(request: Request) {
  if (!ONLINE) return Response.json({ error: "Online play is not set up" }, { status: 503 });
  const parsed = Request_.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Bad request" }, { status: 400 });
  const body = parsed.data;
  try {
    switch (body.action) {
      case "join":
        return Response.json(await joinQueue(body.player));
      case "state":
        return Response.json(await getState(body.player, body.round));
      case "leave":
        await leaveQueue(body.player);
        return Response.json(null);
      case "answer":
        return Response.json(await answerQuestion(body.player, body.question, body.value));
    }
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Online play is not answering" }, { status: 502 });
  }
}
