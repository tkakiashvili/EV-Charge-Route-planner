"use client";

import { useMemo, useRef, useState, useEffect } from "react";
import dynamic from "next/dynamic";
import type { RouteResult } from "@/lib/simulate";
import type { Dict, Lang } from "./i18n";
import BatteryChart from "./BatteryChart";
import { Icon, type IconName } from "./icons";
import TripFeedback from "./TripFeedback";

// Leaflet needs the browser (window), so the map is not prerendered.
const RouteMap = dynamic(() => import("./RouteMap"), { ssr: false, loading: () => <div className="map map-loading" /> });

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
  const [route, setRoute] = useState<RouteResult | null>(example);
  const [isExample, setIsExample] = useState(example !== null);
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
    <div className="workspace">
      <form className="panel area-form planner" onSubmit={onPlan} noValidate>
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

      <Summary route={route} t={t} lang={lang} isExample={isExample} />

      <section className="panel area-chat chat" aria-label={t.chat.title}>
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
        <Icon name={icon} size={22} />
      </span>
      <div>
        <span className="kpi-label">{label}</span>
        <strong className="kpi-value">{value}</strong>
        {sub && <small>{sub}</small>}
      </div>
    </div>
  );
}

function Summary({ route, t, lang, isExample }: { route: RouteResult | null; t: Dict; lang: Lang; isExample: boolean }) {
  const s = t.summary;
  if (!route)
    return (
      <section className="panel area-result summary">
        <h2>{s.title}</h2>
        <p className="muted">{s.emptyHint}</p>
      </section>
    );
  if (!route.ok)
    return (
      <section className="panel area-result summary">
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
    <section className="panel area-result summary">
      <div className="result-head">
        <span className="eyebrow">
          {s.title}
          {isExample && <span className="tag">{s.example}</span>}
        </span>
        <div className="result-title">
          <h2>
            {route.start.id} <span className="arrow">→</span> {route.destination.id}
          </h2>
          <span className={route.reachable ? "status ok" : "status bad"}>
            <Icon name={route.reachable ? "flag" : "stop"} size={16} />
            {route.reachable ? s.reachable : s.notReachable}
          </span>
        </div>
        <p className="muted small">
          {message}
          {isExample && ` ${s.exampleHint}`}
        </p>
      </div>

      <div className="kpis">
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

      <RouteMap route={route} t={t} />
      <ul className="map-legend">
        <li>
          <span className="lg-line" /> {s.map.route}
        </li>
        <li>
          <span className="lg-stop">1</span> {s.map.stop}
        </li>
        {!route.reachable && (
          <li>
            <span className="lg-line bad" /> {s.map.stuck}
          </li>
        )}
      </ul>

      <BatteryChart route={route} t={t} />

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

      {!isExample && (
        <TripFeedback
          key={`${route.start.id}|${route.destination.id}|${route.startBatteryPercent}|${route.plannedDistanceKm}`}
          route={route}
          t={t}
          lang={lang}
        />
      )}
    </section>
  );
}
