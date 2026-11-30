import { GoogleGenAI } from "@google/genai";
import { auth } from "@/auth";
import { TOOL_DECLARATIONS, runTool } from "@/lib/tools";
import type { RouteResult } from "@/lib/simulate";

const MODEL = "gemini-3.5-flash-lite";
const MAX_TOOL_ROUNDS = 5;

const SYSTEM_INSTRUCTION = `You are "EV Charge Route", an assistant that explains electric-vehicle charging-route simulations.
Rules:
- Use ONLY the output of your tools for any fact about places, chargers, distances, battery levels or times. Never invent chargers, distances, times or statistics.
- Do not add facts that are not in the tool output, e.g. which cars may use a station, its power, speed, price or reliability. If asked, say the dataset does not contain it.
- Place names must be exact ("City, ST"). If unsure, call list_places first.
- To plan a trip you need start, destination, current battery % and full-charge range in km. If any is missing, ask the user for it.
- If a tool returns an error, or the destination is not reachable, or the data cannot answer the question, say so plainly.
- Always mention that this is a simulation using straight-line distances and assumed speed and charging time, not real road routing.
- Data source: U.S. Department of Energy, Alternative Fuels Data Center (AFDC), electric charging stations in the US and Canada, downloaded Nov 27 2026. The data has no charging power (kW), no live availability and little pricing.
- Use km. Keep answers short and clear.
- Write plain text only (no Markdown: no **, #, or tables). Simple numbered or dashed lists are fine.`;

type Step = { type: string; id?: string; name?: string; arguments?: Record<string, unknown> };

export async function POST(request: Request) {
  if (!(await auth())?.user) return Response.json({ error: "Please sign in.", code: "unauthorized" }, { status: 401 });

  let body: { message?: unknown; previousInteractionId?: unknown; language?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body.", code: "bad_request" }, { status: 400 });
  }
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message) return Response.json({ error: "Please type a message.", code: "empty" }, { status: 400 });
  if (message.length > 2000) return Response.json({ error: "Message is too long (max 2000 characters).", code: "too_long" }, { status: 400 });
  const previousId = typeof body.previousInteractionId === "string" && body.previousInteractionId ? body.previousInteractionId : undefined;

  const instruction =
    SYSTEM_INSTRUCTION +
    (body.language === "ka"
      ? "\n- Reply in Georgian (ქართული). Keep place names and station names exactly as in the data."
      : "\n- Reply in English.");

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return Response.json({ error: "Server is missing GEMINI_API_KEY. Add it to .env.local.", code: "missing_key" }, { status: 500 });

  const client = new GoogleGenAI({ apiKey });
  let route: RouteResult | null = null;

  try {
    let interaction = await client.interactions.create({
      model: MODEL,
      system_instruction: instruction,
      tools: TOOL_DECLARATIONS,
      input: message,
      previous_interaction_id: previousId,
    });

    for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
      const calls = ((interaction.steps || []) as Step[]).filter((s) => s.type === "function_call");
      if (calls.length === 0) break;
      const results = calls.map((c) => {
        const out = runTool(c.name || "", c.arguments || {});
        if (out.route) route = out.route;
        return { type: "function_result" as const, call_id: c.id || "", name: c.name, result: JSON.stringify(out.result) };
      });
      interaction = await client.interactions.create({
        model: MODEL,
        system_instruction: instruction,
        tools: TOOL_DECLARATIONS,
        input: results,
        previous_interaction_id: interaction.id,
      });
    }

    const reply = interaction.output_text?.trim();
    if (!reply) {
      return Response.json(
        { error: "The AI service (Gemini) did not return an answer. Please try again.", code: "ai_empty", route, interactionId: interaction.id },
        { status: 502 },
      );
    }
    return Response.json({ reply, route, interactionId: interaction.id });
  } catch (e) {
    console.error("Gemini error:", e);
    const detail = e instanceof Error ? e.message : String(e);
    const status =
      typeof (e as { status?: unknown })?.status === "number"
        ? (e as { status: number }).status
        : Number(/^(\d{3})\b/.exec(detail)?.[1]);
    let error = `The AI service (Gemini) failed: ${detail.slice(0, 300)}`;
    let code = "ai_failed";
    if (status === 400 || status === 401 || status === 403) {
      error = "The AI service (Gemini) rejected the request. Check that GEMINI_API_KEY is valid.";
      code = "ai_rejected";
    } else if (status === 429) {
      error = "The AI service (Gemini) quota or rate limit was reached. Please wait and try again.";
      code = "ai_quota";
    }
    return Response.json({ error, code }, { status: 502 });
  }
}
