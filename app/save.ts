/** Sends survey answers or trip feedback to /api/feedback. Returns null on success, or an error code. */
export async function saveToSheet(payload: Record<string, unknown>): Promise<string | null> {
  try {
    const res = await fetch("/api/feedback", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; code?: string };
    return data.ok ? null : data.code || "save_failed";
  } catch {
    return "network";
  }
}
