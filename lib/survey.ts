// Reads the survey and feedback rows from the Google Sheet (via the Apps Script doGet in apps-script/Code.gs)
// and turns them into totals for the website. Names and emails never leave the sheet, and
// the free-text answers are not passed on to the browser.

export const FREQUENCIES = ["weekly", "monthly", "few_per_year", "rarely"] as const;

export type SurveyStats = {
  surveys: number;
  firstAt: string | null;
  feedback: { total: number; yes: number; no: number };
  frequency: { answered: number; counts: Record<(typeof FREQUENCIES)[number], number> };
};

type Row = Record<string, unknown>;

/** Rows from the setup tests ("type" = test, or text marked "TEST row") are not counted. */
const isTest = (r: Row) => r.type === "test" || Object.values(r).some((v) => typeof v === "string" && /TEST row/i.test(v));

export function summarize(rows: Row[]): SurveyStats {
  const real = rows.filter((r) => !isTest(r));
  const surveys = real.filter((r) => r.type === "survey");
  const feedback = real.filter((r) => r.type === "feedback");

  const counts = { weekly: 0, monthly: 0, few_per_year: 0, rarely: 0 };
  for (const r of surveys) {
    const v = r.q3_how_often;
    if (typeof v === "string" && v in counts) counts[v as keyof typeof counts]++;
  }
  const times = surveys.map((r) => String(r.time || "")).filter(Boolean).sort();

  return {
    surveys: surveys.length,
    firstAt: times[0] ?? null,
    feedback: {
      total: feedback.length,
      yes: feedback.filter((r) => r.useful === "yes").length,
      no: feedback.filter((r) => r.useful === "no").length,
    },
    frequency: { answered: Object.values(counts).reduce((a, b) => a + b, 0), counts },
  };
}

/** All rows without name/email, straight from the sheet. Server only. */
export async function fetchRows(): Promise<Row[]> {
  const url = process.env.SHEETS_WEBHOOK_URL;
  const secret = process.env.SHEETS_SECRET;
  if (!url || !secret) throw new Error("not_configured");
  const res = await fetch(`${url}?secret=${encodeURIComponent(secret)}`, { signal: AbortSignal.timeout(15000), cache: "no-store" });
  const data = (await res.json()) as { ok?: boolean; rows?: Row[]; error?: string };
  if (!data.ok || !Array.isArray(data.rows)) throw new Error(data.error || "read_failed");
  return data.rows;
}

// The totals are kept for 5 minutes, so the sheet is not read on every page view.
let cache: { at: number; stats: SurveyStats } | null = null;

export async function getSurveyStats(): Promise<SurveyStats> {
  if (cache && Date.now() - cache.at < 5 * 60 * 1000) return cache.stats;
  const stats = summarize(await fetchRows());
  cache = { at: Date.now(), stats };
  return stats;
}
