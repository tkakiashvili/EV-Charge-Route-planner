// Saves survey answers and trip feedback to Google Sheets (via the Apps Script web app in apps-script/Code.gs).
// The secret stays on the server; the browser only talks to this route.
// Name and email come from the Google sign-in session, never from the request body.

import { auth } from "@/auth";

const MAX = 1000;
const FREQUENCIES = ["weekly", "monthly", "few_per_year", "rarely"];

const text = (v: unknown) => (typeof v === "string" ? v.trim().slice(0, MAX) : "");
const bad = (code: string, status = 400) => Response.json({ ok: false, code }, { status });

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.email) return bad("unauthorized", 401);
  const user = { name: (session.user.name || "").slice(0, 200), email: session.user.email.slice(0, 200) };

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return bad("bad_request");
  }
  const language = body.language === "ka" ? "ka" : "en";

  let fields: Record<string, string>;
  if (body.kind === "survey") {
    if (body.consent !== true) return bad("no_consent");
    const frequency = typeof body.q3 === "string" && FREQUENCIES.includes(body.q3) ? body.q3 : "";
    const answers = [text(body.q1), text(body.q2), frequency, text(body.q4), text(body.q5)];
    if (answers.every((a) => a === "")) return bad("empty");
    fields = {
      type: "survey",
      language,
      consent: "yes",
      ...user,
      q1_last_problem: answers[0],
      q2_how_now_hardest: answers[1],
      q3_how_often: answers[2],
      q4_tools_tried: answers[3],
      q5_what_helps: answers[4],
    };
  } else if (body.kind === "feedback") {
    if (body.useful !== "yes" && body.useful !== "no") return bad("bad_request");
    fields = {
      type: "feedback",
      language,
      ...user,
      useful: body.useful,
      comment: text(body.comment),
      route: text(body.route).slice(0, 200),
      battery_percent: text(body.battery).slice(0, 10),
      reachable: body.reachable === true ? "yes" : body.reachable === false ? "no" : "",
      stops: text(body.stops).slice(0, 10),
    };
  } else {
    return bad("bad_request");
  }

  const url = process.env.SHEETS_WEBHOOK_URL;
  const secret = process.env.SHEETS_SECRET;
  if (!url || !secret) return bad("not_configured", 500);

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ secret, fields }),
      signal: AbortSignal.timeout(15000),
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (!data.ok) {
      console.error("Sheets rejected the row:", res.status, data.error);
      return bad("save_failed", 502);
    }
    return Response.json({ ok: true });
  } catch (e) {
    console.error("Sheets request failed:", e);
    return bad("save_failed", 502);
  }
}
