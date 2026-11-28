"use client";

import { useMemo, useRef, useState, useEffect } from "react";
import type { RouteResult } from "@/lib/simulate";
import type { Dict, Lang } from "./i18n";
import BatteryChart from "./BatteryChart";

type Msg = { role: "user" | "assistant" | "error"; text: string };

export default function ChatPlanner({ places, lang, t }: { places: string[]; lang: Lang; t: Dict }) {
  const placeSet = useMemo(() => new Set(places.map((p) => p.toLowerCase())), [places]);
  const [start, setStart] = useState("");
  const [destination, setDestination] = useState("");
  const [battery, setBattery] = useState("80");
  const [range, setRange] = useState("400");
  const [formError, setFormError] = useState<null | ((d: Dict) => string)>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [route, setRoute] = useState<RouteResult | null>(null);
  const [interactionId, setInteractionId] = useState<string | undefined>();
  const messagesBox = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = messagesBox.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, loading]);

  async function send(text: string) {
    setMessages((m) => [...m, { role: "user", text }]);
    setLoading(true);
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
      if (data.route) setRoute(data.route);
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
    send(t.planner.message(s, d, b, r));
  }

  function onChat(e: React.FormEvent) {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text) return;
    setChatInput("");
    send(text);
  }

  return (
    <div className="grid">
      <div className="col">
        <form className="card planner" onSubmit={onPlan} noValidate>
          <h2>{t.planner.title}</h2>
          <datalist id="places">
            {places.map((p) => (
              <option key={p} value={p} />
            ))}
          </datalist>
          <label>
            {t.planner.start}
            <input list="places" value={start} onChange={(e) => setStart(e.target.value)} placeholder={t.planner.placeholderStart} autoComplete="off" />
          </label>
          <label>
            {t.planner.destination}
            <input list="places" value={destination} onChange={(e) => setDestination(e.target.value)} placeholder={t.planner.placeholderDest} autoComplete="off" />
          </label>
          <div className="row">
            <label>
              {t.planner.battery}
              <input type="number" inputMode="decimal" min={1} max={100} value={battery} onChange={(e) => setBattery(e.target.value)} />
            </label>
            <label>
              {t.planner.range}
              <input type="number" inputMode="decimal" min={50} max={1500} value={range} onChange={(e) => setRange(e.target.value)} />
            </label>
          </div>
          {formError && <p className="error" role="alert">{formError(t)}</p>}
          <button type="submit" className="primary" disabled={loading}>
            {loading ? t.planner.planning : t.planner.submit}
          </button>
        </form>

        <Summary route={route} t={t} />
      </div>

      <section className="card chat" aria-label={t.chat.title}>
        <h2>{t.chat.title}</h2>
        <p className="muted small">{t.chat.subtitle}</p>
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
      </section>
    </div>
  );
}

function BatteryBar({ from, to }: { from: number; to: number }) {
  const lo = Math.max(0, Math.min(from, to));
  const hi = Math.min(100, Math.max(from, to));
  return (
    <div className="battery" aria-hidden="true">
      <div className="battery-low" style={{ width: `${lo}%` }} />
      <div className="battery-charge" style={{ width: `${hi - lo}%` }} />
    </div>
  );
}

function Summary({ route, t }: { route: RouteResult | null; t: Dict }) {
  const s = t.summary;
  if (!route)
    return (
      <section className="card summary">
        <h2>{s.title}</h2>
        <p className="muted">{s.emptyHint}</p>
      </section>
    );
  if (!route.ok)
    return (
      <section className="card summary">
        <h2>{s.title}</h2>
        <p className="error">{route.error}</p>
      </section>
    );

  const message = route.reachable
    ? route.stops.length === 0
      ? s.msgNoStops
      : s.msgStops(route.stops.length)
    : route.chargersInCorridor === 0
      ? s.msgNoCorridor(route.assumptions.corridorKm)
      : s.msgStuck(route.stuckAfterKm ?? 0, route.remainingKmWhenStuck ?? 0);

  return (
    <section className="card summary">
      <div className="summary-head">
        <h2>{s.title}</h2>
        <span className={route.reachable ? "badge ok" : "badge bad"}>{route.reachable ? s.reachable : s.notReachable}</span>
      </div>
      <p className="route-title">
        {route.start.id} → {route.destination.id}
      </p>
      <p className="muted small">{message}</p>

      <div className="kpis">
        <div className="kpi">
          <span>{route.reachable ? s.totalTime : s.timeBeforeStuck}</span>
          <strong>{s.time(route.totalMinutes)}</strong>
          <small>
            {s.driving} {s.time(route.drivingMinutes)} · {s.charging} {s.time(route.chargingMinutes)}
          </small>
        </div>
        <div className="kpi">
          <span>{s.chargersReached}</span>
          <strong>{route.chargersUsed}</strong>
          <small>
            {s.corridor}: {route.chargersInCorridor}
          </small>
        </div>
        <div className="kpi">
          <span>{route.reachable ? s.distance : s.distanceStuck}</span>
          <strong>{route.plannedDistanceKm} km</strong>
          <small>
            {s.straight}: {route.directDistanceKm} km
          </small>
        </div>
        {route.arrivalBatteryPercent !== null && (
          <div className="kpi">
            <span>{s.arrival}</span>
            <strong>{route.arrivalBatteryPercent}%</strong>
          </div>
        )}
      </div>

      <BatteryChart route={route} t={t} />

      <ol className="timeline">
        <li className="tl start">
          <div className="tl-title">{s.startLabel}: {route.start.id}</div>
        </li>
        {route.stops.map((st) => (
          <li key={st.stationId} className="tl stop">
            <div className="tl-title">
              {st.order}. {st.name}
            </div>
            <div className="tl-sub">
              {st.address}, {st.city}, {st.state}
            </div>
            <BatteryBar from={st.arrivalBatteryPercent} to={st.departureBatteryPercent} />
            <div className="tl-sub muted">{s.stopLine(st.kmFromStart, st.arrivalBatteryPercent, st.departureBatteryPercent, st.chargeMinutes)}</div>
            <div className="tl-sub muted">
              {s.ports(st.dcFastPorts)} · {st.network} · {st.connectors.join(", ")}
            </div>
          </li>
        ))}
        {route.reachable ? (
          <li className="tl end">
            <div className="tl-title">{s.destLabel}: {route.destination.id}</div>
            {route.arrivalBatteryPercent !== null && <div className="tl-sub muted">{s.arriveWith(route.arrivalBatteryPercent)}</div>}
          </li>
        ) : (
          <li className="tl stuck">
            <div className="tl-title">{s.stuckLabel}</div>
            <div className="tl-sub">{s.stuckText(route.remainingKmWhenStuck ?? 0)}</div>
          </li>
        )}
      </ol>
    </section>
  );
}
