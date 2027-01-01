import { z } from "zod";
import { LOBBY_CODE, QUESTIONS } from "@/game/online";
import { answerQuestion, getState, joinLobby, joinQueue, leaveQueue, NotReady, ONLINE, startLobby } from "@/lib/online-server";

const player = z.uuid();
const Request_ = z.discriminatedUnion("action", [
  z.object({ action: z.literal("join"), player }),
  z.object({ action: z.literal("lobby"), player, code: z.string().regex(LOBBY_CODE).optional() }),
  z.object({ action: z.literal("start"), player }),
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
      case "lobby":
        return Response.json(await joinLobby(body.player, body.code));
      case "start":
        return Response.json(await startLobby(body.player));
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
    if (error instanceof NotReady) return Response.json({ error: "Not set up yet" }, { status: 501 });
    return Response.json({ error: "Online play is not answering" }, { status: 502 });
  }
}
