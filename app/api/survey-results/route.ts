import { auth } from "@/auth";
import { getSurveyStats } from "@/lib/survey";

// Totals of the survey and trip feedback for the home page. Only counts: no names, emails or free text.
export async function GET() {
  if (!(await auth())?.user) return Response.json({ ok: false, code: "unauthorized" }, { status: 401 });
  try {
    const stats = await getSurveyStats();
    return Response.json({ ok: true, ...stats }, { headers: { "cache-control": "private, no-store" } });
  } catch (e) {
    console.error("Survey results could not be read:", e);
    return Response.json({ ok: false, code: "read_failed" }, { status: 502 });
  }
}
