"use client";

import { useState } from "react";
import type { RouteResult } from "@/lib/simulate";
import type { Dict, Lang } from "./i18n";
import { saveToSheet } from "./save";

type OkRoute = Extract<RouteResult, { ok: true }>;

/** "Was this plan useful?" under a planned trip. Mount with a key per route so it resets for each new trip. */
export default function TripFeedback({ route, t, lang }: { route: OkRoute; t: Dict; lang: Lang }) {
  const f = t.feedback;
  const [useful, setUseful] = useState<"yes" | "no" | null>(null);
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function send() {
    if (!useful) return;
    setSending(true);
    setError(null);
    const err = await saveToSheet({
      kind: "feedback",
      language: lang,
      useful,
      comment,
      route: `${route.start.id} → ${route.destination.id}`,
      battery: String(route.startBatteryPercent),
      reachable: route.reachable,
      stops: String(route.stops.length),
    });
    setSending(false);
    if (err) return setError(err);
    setDone(true);
  }

  if (done)
    return (
      <div className="feedback saved" role="status">
        <p>{f.done}</p>
      </div>
    );

  return (
    <div className="feedback">
      <div className="feedback-row">
        <span className="feedback-q">{f.question}</span>
        <div className="yes-no" role="group" aria-label={f.question}>
          <button type="button" className={useful === "yes" ? "on" : ""} aria-pressed={useful === "yes"} onClick={() => setUseful("yes")}>
            {f.yes}
          </button>
          <button type="button" className={useful === "no" ? "on" : ""} aria-pressed={useful === "no"} onClick={() => setUseful("no")}>
            {f.no}
          </button>
        </div>
      </div>
      {useful && (
        <div className="feedback-more">
          <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder={f.comment} rows={2} maxLength={1000} />
          {error && (
            <p className="error" role="alert">
              {t.saveErrors[error] || t.saveErrors.save_failed}
            </p>
          )}
          <div className="feedback-actions">
            <span className="muted small">{f.note}</span>
            <button type="button" className="primary" onClick={send} disabled={sending}>
              {sending ? t.survey.sending : f.send}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
