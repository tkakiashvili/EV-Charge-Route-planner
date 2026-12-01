"use client";

import Link from "next/link";
import type { RouteResult } from "@/lib/simulate";
import ChatPlanner from "./ChatPlanner";
import { Icon } from "./icons";
import type { Assumptions, Stats } from "./i18n";
import { useLang } from "./LangContext";
import RouteMapLazy from "./RouteMapLazy";
import SurveyResults from "./SurveyResults";

type OkRoute = Extract<RouteResult, { ok: true }>;
export type Example = { route: OkRoute; range: number };

type Props = {
  places: string[];
  stats: Stats;
  assumptions: Assumptions;
  examples: { ok: Example | null; stuck: Example | null };
};

export default function App({ places, stats, assumptions, examples }: Props) {
  const { lang, t } = useLang();
  const ex = examples.ok;
  const compare = [examples.ok, examples.stuck].filter((e): e is Example => e !== null);

  return (
    <main id="top">
      {/* Hero */}
      <section className="hero">
        <h1>
          <span>{t.hero.title1}</span> <span className="accent-line">{t.hero.title2}</span>
        </h1>
        <p className="hero-text">{t.hero.text}</p>
        <a href="#planner" className="btn-primary">
          {t.hero.cta} <span aria-hidden="true">→</span>
        </a>
        <p className="hero-note">{t.hero.note(stats)}</p>
      </section>

      {/* Planner (app window) + assistant */}
      <div className="wrap">
        <ChatPlanner places={places} lang={lang} t={t} example={ex?.route ?? null} />
      </div>

      {/* How it works */}
      <section className="wrap steps-section" aria-labelledby="how-title">
        <h2 id="how-title" className="section-title">
          {t.how.title}
        </h2>
        <p className="section-sub">{t.how.subtitle}</p>
        <ol className="steps">
          {t.how.steps(assumptions).map((s, i) => (
            <li key={s.title} className="step">
              <span className="step-num" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="step-title">{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
        {ex && (
          <p className="steps-example">
            {t.how.example({
              from: ex.route.start.id,
              to: ex.route.destination.id,
              battery: ex.route.startBatteryPercent,
              range: ex.range,
              stops: ex.route.stops.length,
              km: ex.route.plannedDistanceKm,
              time: t.summary.time(ex.route.totalMinutes),
              arrival: ex.route.arrivalBatteryPercent ?? 0,
            })}
          </p>
        )}
      </section>

      {/* Facts strip */}
      <section className="facts" aria-label={t.glance.tableTitle}>
        <ul className="wrap facts-list">
          {t.facts(stats).map((f) => (
            <li key={f.text}>
              <Icon name={f.icon} size={20} />
              <span>{f.text}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* In short + at a glance */}
      <section className="wrap glance" aria-labelledby="glance-title">
        <div className="glance-text">
          <span className="eyebrow-label">{t.glance.eyebrow}</span>
          <h2 id="glance-title">{t.glance.title}</h2>
          <p>{t.glance.text}</p>
        </div>
        <div className="glance-card">
          <h3>{t.glance.tableTitle}</h3>
          <dl>
            {t.glance.rows(assumptions, stats).map(([k, v]) => (
              <div key={k} className="glance-row">
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Two real results side by side */}
      {compare.length > 0 && (
        <section className="dark-band" aria-labelledby="compare-title">
          <div className="wrap">
            <div className="dark-head">
              <span className="eyebrow-label">{t.compare.eyebrow}</span>
              <h2 id="compare-title">{t.compare.title}</h2>
              <p>{t.compare.text}</p>
            </div>
            <div className="compare-grid">
              {compare.map(({ route, range }) => (
                <figure key={route.destination.id} className="compare-card">
                  <div className="map-wrap compare-map">
                    <RouteMapLazy route={route} t={t} />
                    <div className="map-chips">
                      <span className={route.reachable ? "chip chip-status ok" : "chip chip-status bad"}>
                        <span className="chip-dot" />
                        {route.reachable ? t.summary.reachable : t.summary.notReachable}
                      </span>
                      <span className="chip">
                        {route.reachable
                          ? t.compare.ok(route.stops.length, route.plannedDistanceKm, route.arrivalBatteryPercent ?? 0)
                          : t.compare.stuck(route.stuckAfterKm ?? 0, route.remainingKmWhenStuck ?? 0)}
                      </span>
                    </div>
                  </div>
                  <figcaption>
                    <strong>
                      {route.start.id} → {route.destination.id}
                    </strong>
                    <span>{t.compare.inputs(route.startBatteryPercent, range)}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Live survey results from the Google Sheet */}
      <SurveyResults t={t} lang={lang} />

      {/* What the data cannot tell */}
      <section className="wrap limits" aria-labelledby="limits-title">
        <h2 id="limits-title">{t.limitsShort.title}</h2>
        <ul className="limit-grid">
          {t.limitsShort.items.map((l) => (
            <li key={l.text}>
              <span className="limit-icon">
                <Icon name={l.icon} size={20} />
              </span>
              {l.text}
            </li>
          ))}
        </ul>
        <Link href="/about" className="more">
          {t.limitsShort.more} →
        </Link>
      </section>

      <div className="wrap callout-wrap">
        <Link href="/survey" className="callout">
          <span className="callout-icon">
            <Icon name="car" size={22} />
          </span>
          <span className="callout-text">{t.callout.text}</span>
          <span className="callout-link">{t.callout.link} →</span>
        </Link>
      </div>
    </main>
  );
}
