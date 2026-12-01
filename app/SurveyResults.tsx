"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { SurveyStats } from "@/lib/survey";
import type { Dict, Lang } from "./i18n";

const KEYS = ["weekly", "monthly", "few_per_year", "rarely"] as const;
const pct = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0);

/** Live totals from the survey sheet: number of answers, trip ratings, and how often people take long trips. */
export default function SurveyResults({ t, lang }: { t: Dict; lang: Lang }) {
  const r = t.results;
  const [stats, setStats] = useState<SurveyStats | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/api/survey-results")
      .then((res) => res.json())
      .then((d) => {
        if (!alive) return;
        if (d.ok) setStats(d as SurveyStats);
        else setFailed(true);
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, []);

  const date = (iso: string) =>
    new Date(iso).toLocaleDateString(lang === "ka" ? "ka-GE" : "en-GB", { day: "numeric", month: "long", year: "numeric" });

  return (
    <section className="wrap results" aria-labelledby="results-title" aria-busy={!stats && !failed}>
      <span className="eyebrow-label">{r.eyebrow}</span>
      <h2 id="results-title" className="section-title">
        {r.title}
      </h2>
      <p className="section-sub">{r.sub}</p>

      {failed ? (
        <p className="muted">{r.error}</p>
      ) : !stats ? (
        <div className="results-grid" aria-label={r.loading}>
          <div className="stat-tile skeleton" />
          <div className="stat-tile skeleton" />
          <div className="freq-card skeleton" />
        </div>
      ) : stats.surveys === 0 && stats.feedback.total === 0 ? (
        <p className="muted">
          {r.empty}{" "}
          <Link href="/survey">{r.cta} →</Link>
        </p>
      ) : (
        <>
          <div className="results-grid">
            <div className="stat-tile">
              <span className="stat-label">{r.answers}</span>
              <strong className="stat-value">{stats.surveys}</strong>
              {stats.firstAt && <small>{r.since(date(stats.firstAt))}</small>}
            </div>

            <div className="stat-tile">
              <span className="stat-label">{r.useful}</span>
              {stats.feedback.total > 0 ? (
                <>
                  <strong className="stat-value">{pct(stats.feedback.yes, stats.feedback.total)}%</strong>
                  <span
                    className="meter"
                    role="img"
                    aria-label={r.usefulOf(stats.feedback.yes, stats.feedback.total)}
                    title={r.usefulOf(stats.feedback.yes, stats.feedback.total)}
                  >
                    <span style={{ width: `${pct(stats.feedback.yes, stats.feedback.total)}%` }} />
                  </span>
                  <small>{r.usefulOf(stats.feedback.yes, stats.feedback.total)}</small>
                </>
              ) : (
                <small>{r.noFeedback}</small>
              )}
            </div>

            <figure className="freq-card">
              <figcaption>
                <strong>{r.freqTitle}</strong>
                <small>{r.freqSub(stats.frequency.answered)}</small>
              </figcaption>
              <ul className="freq-bars">
                {KEYS.map((k) => {
                  const n = stats.frequency.counts[k];
                  const share = pct(n, stats.frequency.answered);
                  const label = t.survey.freq[k];
                  return (
                    <li key={k} title={`${label}: ${n} (${share}%)`}>
                      <span className="freq-name">{label}</span>
                      <span className="freq-track" aria-hidden="true">
                        <span className="freq-bar" style={{ width: `${share}%` }} />
                      </span>
                      <span className="freq-val">
                        {n} · {share}%
                      </span>
                    </li>
                  );
                })}
              </ul>
            </figure>
          </div>
          <Link href="/survey" className="more">
            {r.cta} →
          </Link>
        </>
      )}
    </section>
  );
}
