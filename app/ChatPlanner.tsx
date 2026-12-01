"use client";

import { useMemo, useRef, useState, useEffect } from "react";
import type { RouteResult } from "@/lib/simulate";
import type { Dict, Lang } from "./i18n";
import BatteryChart from "./BatteryChart";
import { Icon, type IconName } from "./icons";
import RouteMapLazy from "./RouteMapLazy";
import TripFeedback from "./TripFeedback";

type Msg = { role: "user" | "assistant" | "error"; text: string };

export default function ChatPlanner({
  places,
  lang,
  t,
  example,
}: {
  places: string[];
  lang: Lang;
  t: Dict;
  example: RouteResult | null;
}) {
  const placeSet = useMemo(() => new Set(places.map((p) => p.toLowerCase())), [places]);
  const [start, setStart] = useState("");
  const [destination, setDestination] = useState("");
  const [battery, setBattery] = useState("80");
  const [range, setRange] = useState("400");
  const [formError, setFormError] = useState<null | ((d: Dict) => string)>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [loading, setLoading] = useState(false);
  // True while a trip from the planner form is being planned (not for ordinary chat questions).
  const [planning, setPlanning] = useState(false);
  const [route, setRoute] = useState<RouteResult | null>(example);
  const [isExample, setIsExample] = useState(example !== null);
  const [interactionId, setInteractionId] = useState<string | undefined>();
  const messagesBox = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = messagesBox.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, loading]);

  async function send(text: string, fromPlanner = false) {
    setMessages((m) => [...m, { role: "user", text }]);
    setLoading(true);
    setPlanning(fromPlanner);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message: text, previousInteractionId: interactionId, language: lang }),
      });
      let data: { reply?: string; error?: string; code?: string; route?: RouteResult | null; interactionId?: string };
      try {
        data = await res.json();
      } catch {
        data = {};
      }
      if (data.route) {
        setRoute(data.route);
        setIsExample(false);
      }
      if (data.interactionId) setInteractionId(data.interactionId);
      if (!res.ok || !data.reply) {
        const msg = (data.code && t.chat.errors[data.code]) || data.error || t.chat.generic(res.status);
        setMessages((m) => [...m, { role: "error", text: msg }]);
      } else {
        setMessages((m) => [...m, { role: "assistant", text: data.reply! }]);
      }
    } catch {
      setMessages((m) => [...m, { role: "error", text: t.chat.network }]);
    } finally {
      setLoading(false);
      setPlanning(false);
    }
  }

  function onPlan(e: React.FormEvent) {
    e.preventDefault();
    const s = start.trim();
    const d = destination.trim();
    const b = Number(battery);
    const r = Number(range);
    if (!s || !d) return setFormError(() => (x: Dict) => x.planner.errEmpty);
    if (!placeSet.has(s.toLowerCase())) return setFormError(() => (x: Dict) => x.planner.errNotInList(s));
    if (!placeSet.has(d.toLowerCase())) return setFormError(() => (x: Dict) => x.planner.errNotInList(d));
    if (s.toLowerCase() === d.toLowerCase()) return setFormError(() => (x: Dict) => x.planner.errSame);
    if (battery.trim() === "" || !Number.isFinite(b) || b <= 0 || b > 100) return setFormError(() => (x: Dict) => x.planner.errBattery);
    if (range.trim() === "" || !Number.isFinite(r) || r < 50 || r > 1500) return setFormError(() => (x: Dict) => x.planner.errRange);
    setFormError(null);
    send(t.planner.message(s, d, b, r), true);
  }

  function onChat(e: React.FormEvent) {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text) return;
    setChatInput("");
    send(text);
  }

  const ok = route && route.ok ? route : null;
  const s = t.summary;

  return (
    <>
      <section className="appwin" id="planner" aria-label={t.planner.title}>
        <div className="appwin-side">
          <form className="planner a-form" onSubmit={onPlan} noValidate>
            <h2>{t.planner.title}</h2>
            <datalist id="places">
              {places.map((p) => (
                <option key={p} value={p} />
              ))}
            </datalist>
            <label>
              <span className="label-row">
                <Icon name="pin" size={16} /> {t.planner.start}
              </span>
              <input list="places" value={start} onChange={(e) => setStart(e.target.value)} placeholder={t.planner.placeholderStart} autoComplete="off" />
            </label>
            <label>
              <span className="label-row">
                <Icon name="flag" size={16} /> {t.planner.destination}
              </span>
              <input list="places" value={destination} onChange={(e) => setDestination(e.target.value)} placeholder={t.planner.placeholderDest} autoComplete="off" />
            </label>
            <div className="row">
              <label>
                <span className="label-row">
                  <Icon name="battery" size={16} /> {t.planner.battery}
                </span>
                <input type="number" inputMode="decimal" min={1} max={100} value={battery} onChange={(e) => setBattery(e.target.value)} />
              </label>
              <label>
                <span className="label-row">
                  <Icon name="road" size={16} /> {t.planner.range}
                </span>
                <input type="number" inputMode="decimal" min={50} max={1500} value={range} onChange={(e) => setRange(e.target.value)} />
              </label>
            </div>
            {formError && <p className="error" role="alert">{formError(t)}</p>}
            <button type="submit" className="primary" disabled={loading}>
              {loading ? t.planner.planning : t.planner.submit}
            </button>
          </form>

          <div className={planning ? "a-stops is-planning" : "a-stops"} aria-busy={planning}>
            <TripSide route={route} t={t} isExample={isExample} />
          </div>
        </div>

        <div className={planning ? "appwin-main is-planning" : "appwin-main"} aria-busy={planning}>
          {ok ? (
            <>
              <div className="map-wrap a-map">
                <RouteMapLazy route={ok} t={t} />
                {planning && <PlanningOverlay t={t} />}
                <div className="map-chips">
                  {isExample && <span className="chip chip-tag">{s.example}</span>}
                  <span className={ok.reachable ? "chip chip-status ok" : "chip chip-status bad"}>
                    <span className="chip-dot" />
                    {ok.reachable ? s.reachable : s.notReachable}
                  </span>
                  <span className="chip">{s.chip(ok.plannedDistanceKm, s.time(ok.totalMinutes))}</span>
                </div>
                <ul className="map-legend">
                  <li>
                    <span className="lg-line" /> {s.map.route}
                  </li>
                  <li>
                    <span className="lg-stop">1</span> {s.map.stop}
                  </li>
                  {!ok.reachable && (
                    <li>
                      <span className="lg-line bad" /> {s.map.stuck}
                    </li>
                  )}
                </ul>
              </div>
              <Kpis route={ok} t={t} />
              <div className="a-chart">
                <BatteryChart route={ok} t={t} />
              </div>
              {!isExample && (
                <div className="a-feedback">
                  <TripFeedback key={`${ok.start.id}|${ok.destination.id}|${ok.startBatteryPercent}|${ok.plannedDistanceKm}`} route={ok} t={t} lang={lang} />
                </div>
              )}
            </>
          ) : (
            <div className="map-empty a-map">
              {planning ? (
                <PlanningOverlay t={t} />
              ) : (
                <>
                  <Icon name="pin" size={28} />
                  <p className="muted">{s.emptyHint}</p>
                </>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="assistant" aria-labelledby="assistant-title">
        <div className="assistant-intro">
          <span className="eyebrow-label">{t.chat.title}</span>
          <h2 id="assistant-title">{t.assistantSection.title}</h2>
          <p>{t.assistantSection.text}</p>
        </div>
        <div className="panel chat" aria-label={t.chat.title}>
          <div className="messages" aria-live="polite" ref={messagesBox}>
            {messages.length === 0 && <p className="muted">{t.chat.empty}</p>}
            {messages.map((m, i) => (
              <div key={i} className={`msg ${m.role}`}>{m.text}</div>
            ))}
            {loading && (
              <div className="msg assistant typing">
                <span className="dot" />
                <span className="dot" />
                <span className="dot" />
                <span className="sr-only">{t.chat.thinking}</span>
              </div>
            )}
          </div>
          <form className="chat-form" onSubmit={onChat}>
            <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder={t.chat.placeholder} maxLength={2000} disabled={loading} />
            <button type="submit" className="primary" disabled={loading || !chatInput.trim()}>
              {t.chat.send}
            </button>
          </form>
        </div>
      </section>
    </>
  );
}

/** Covers the map while a trip is being planned. */
function PlanningOverlay({ t }: { t: Dict }) {
  return (
    <div className="planning-overlay" role="status">
      <span className="spinner" aria-hidden="true" />
      <strong>{t.planningOverlay.title}</strong>
      <span>{t.planningOverlay.text}</span>
    </div>
  );
}

function Gauge({ from, to }: { from: number; to: number }) {
  const lo = Math.max(0, Math.min(from, to));
  const hi = Math.min(100, Math.max(from, to));
  return (
    <div className="gauge">
      <span className="gauge-val low">{from}%</span>
      <div className="battery" aria-hidden="true">
        <div className="battery-low" style={{ width: `${lo}%` }} />
        <div className="battery-charge" style={{ width: `${hi - lo}%` }} />
      </div>
      <span className="gauge-val">{to}%</span>
    </div>
  );
}

function Kpi({ icon, label, value, sub, tone }: { icon: IconName; label: string; value: string; sub?: string; tone?: "bad" }) {
  return (
    <div className={tone ? `kpi ${tone}` : "kpi"}>
      <span className="kpi-icon">
        <Icon name={icon} size={20} />
      </span>
      <div>
        <span className="kpi-label">{label}</span>
        <strong className="kpi-value">{value}</strong>
        {sub && <small>{sub}</small>}
      </div>
    </div>
  );
}

type OkRoute = Extract<RouteResult, { ok: true }>;

function Kpis({ route, t }: { route: OkRoute; t: Dict }) {
  const s = t.summary;
  return (
    <div className="kpis a-kpis">
      <Kpi
        icon="clock"
        label={route.reachable ? s.totalTime : s.timeBeforeStuck}
        value={s.time(route.totalMinutes)}
        sub={`${s.driving} ${s.time(route.drivingMinutes)} · ${s.charging} ${s.time(route.chargingMinutes)}`}
      />
      <Kpi
        icon="road"
        label={route.reachable ? s.distance : s.distanceStuck}
        value={`${route.plannedDistanceKm} ${s.km}`}
        sub={`${s.straight}: ${route.directDistanceKm} ${s.km}`}
        tone={route.reachable ? undefined : "bad"}
      />
      <Kpi icon="bolt" label={s.chargersReached} value={String(route.chargersUsed)} sub={`${s.corridor}: ${route.chargersInCorridor}`} />
      {route.arrivalBatteryPercent !== null && <Kpi icon="battery" label={s.arrival} value={`${route.arrivalBatteryPercent}%`} />}
    </div>
  );
}

/** Left column of the planner: the trip title, the summary sentence and the list of stops. */
function TripSide({ route, t, isExample }: { route: RouteResult | null; t: Dict; isExample: boolean }) {
  const s = t.summary;
  if (!route)
    return (
      <div className="trip-side">
        <span className="eyebrow">{s.title}</span>
        <p className="muted">{s.emptyHint}</p>
      </div>
    );
  if (!route.ok)
    return (
      <div className="trip-side">
        <span className="eyebrow">{s.title}</span>
        <p className="error">{route.error}</p>
      </div>
    );

  const message = route.reachable
    ? route.stops.length === 0
      ? s.msgNoStops
      : s.msgStops(route.stops.length)
    : route.chargersInCorridor === 0
      ? s.msgNoCorridor(route.assumptions.corridorKm)
      : s.msgStuck(route.stuckAfterKm ?? 0, route.remainingKmWhenStuck ?? 0);

  return (
    <div className="trip-side">
      <span className="eyebrow">
        {s.title}
        {isExample && <span className="tag">{s.example}</span>}
      </span>
      <h2 className="route-title">
        {route.start.id} <span className="arrow">→</span> {route.destination.id}
      </h2>
      <p className="muted small">
        {message}
        {isExample && ` ${s.exampleHint}`}
      </p>

      <ol className="stops">
        <li className="stop start">
          <span className="stop-mark">
            <Icon name="pin" size={18} />
          </span>
          <div className="stop-body">
            <div className="stop-name">{route.start.id}</div>
            <div className="muted small">
              {s.startLabel} · {s.startWith(route.startBatteryPercent)}
            </div>
          </div>
        </li>
        {route.stops.map((st) => (
          <li key={st.stationId} className="stop charge">
            <span className="stop-mark">{st.order}</span>
            <div className="stop-body">
              <div className="stop-name">{st.name}</div>
              <div className="muted small">
                {st.address}, {st.city}, {st.state}
              </div>
              <Gauge from={st.arrivalBatteryPercent} to={st.departureBatteryPercent} />
              <ul className="stop-tags">
                <li>
                  <Icon name="road" size={15} /> {s.fromStart(st.kmFromStart)}
                </li>
                <li>
                  <Icon name="clock" size={15} /> {s.chargeFor(st.chargeMinutes)}
                </li>
                <li>
                  <Icon name="plug" size={15} /> {s.ports(st.dcFastPorts)} · {st.connectors.join(", ")}
                </li>
                <li>
                  <Icon name="bolt" size={15} /> {st.network}
                </li>
              </ul>
            </div>
          </li>
        ))}
        {route.reachable ? (
          <li className="stop end">
            <span className="stop-mark">
              <Icon name="flag" size={18} />
            </span>
            <div className="stop-body">
              <div className="stop-name">{route.destination.id}</div>
              <div className="muted small">
                {s.destLabel}
                {route.arrivalBatteryPercent !== null && ` · ${s.arriveWith(route.arrivalBatteryPercent)}`}
              </div>
            </div>
          </li>
        ) : (
          <li className="stop stuck">
            <span className="stop-mark">!</span>
            <div className="stop-body">
              <div className="stop-name">{s.stuckLabel}</div>
              <div className="small">{s.stuckText(route.remainingKmWhenStuck ?? 0)}</div>
            </div>
          </li>
        )}
      </ol>
    </div>
  );
}
