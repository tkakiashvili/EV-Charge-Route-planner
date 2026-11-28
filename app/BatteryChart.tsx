"use client";

import { useEffect, useRef, useState } from "react";
import type { RouteResult } from "@/lib/simulate";
import type { Dict } from "./i18n";

type OkRoute = Extract<RouteResult, { ok: true }>;
type Pt = { km: number; pct: number; label: string };

function niceStep(max: number) {
  for (const s of [10, 20, 25, 50, 100, 200, 250, 500, 1000]) if (max / s <= 6) return s;
  return 2000;
}

export default function BatteryChart({ route, t }: { route: OkRoute; t: Dict }) {
  const c = t.summary.chart;
  const wrap = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(560);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(260, e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Points of the battery line.
  const pts: Pt[] = [{ km: 0, pct: route.startBatteryPercent, label: `${c.start}: ${route.start.id}` }];
  for (const s of route.stops) {
    pts.push({ km: s.kmFromStart, pct: s.arrivalBatteryPercent, label: c.arrive(s.order, s.name) });
    pts.push({ km: s.kmFromStart, pct: s.departureBatteryPercent, label: c.leave(s.order, s.name) });
  }
  if (route.reachable && route.arrivalBatteryPercent !== null)
    pts.push({ km: route.plannedDistanceKm, pct: route.arrivalBatteryPercent, label: `${c.destination}: ${route.destination.id}` });

  const stuckKm = route.reachable ? null : route.stuckAfterKm ?? 0;
  const maxKm = Math.max(1, route.reachable ? route.plannedDistanceKm : (stuckKm ?? 0) + (route.remainingKmWhenStuck ?? 0));
  const reserve = route.assumptions.reservePercent;

  const h = width < 420 ? 190 : 220;
  const m = { top: 14, right: 16, bottom: 34, left: 40 };
  const iw = width - m.left - m.right;
  const ih = h - m.top - m.bottom;
  const x = (km: number) => m.left + (km / maxKm) * iw;
  const y = (p: number) => m.top + (1 - p / 100) * ih;

  const step = niceStep(maxKm);
  const xTicks: number[] = [];
  for (let k = 0; k <= maxKm + 0.001; k += step) xTicks.push(k);
  const yTicks = [0, 25, 50, 75, 100];

  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${x(p.km).toFixed(1)},${y(p.pct).toFixed(1)}`).join(" ");
  const last = pts[pts.length - 1];
  const area = `${line} L${x(last.km).toFixed(1)},${y(0)} L${x(0)},${y(0)} Z`;
  const end = route.reachable ? last : null;

  const tip = active !== null ? pts[active] : null;
  const tipLeft = tip ? Math.min(Math.max(x(tip.km), 90), width - 90) : 0;
  const tipAbove = tip ? y(tip.pct) > 70 : true;

  return (
    <figure className="chart">
      <figcaption>
        <strong>{c.title}</strong>
        <span className="muted small">{c.subtitle}</span>
      </figcaption>
      <div className="chart-wrap" ref={wrap}>
        <svg width={width} height={h} role="img" aria-label={c.aria(route.start.id, route.destination.id)} onMouseLeave={() => setActive(null)}>
          {/* grid + y axis */}
          {yTicks.map((v) => (
            <g key={v}>
              <line x1={m.left} x2={width - m.right} y1={y(v)} y2={y(v)} className="grid" />
              <text x={m.left - 8} y={y(v)} className="tick" textAnchor="end" dominantBaseline="middle">
                {v}%
              </text>
            </g>
          ))}
          {/* x axis */}
          {xTicks.map((k) => (
            <text key={k} x={x(k)} y={h - m.bottom + 16} className="tick" textAnchor="middle">
              {k}
            </text>
          ))}
          <text x={width - m.right} y={h - 4} className="tick" textAnchor="end">
            km
          </text>

          {/* not reachable zone */}
          {stuckKm !== null && (
            <g>
              <rect x={x(stuckKm)} y={m.top} width={Math.max(0, x(maxKm) - x(stuckKm))} height={ih} className="stuck-zone" />
              <text x={(x(stuckKm) + x(maxKm)) / 2} y={m.top + 16} className="stuck-label" textAnchor="middle">
                {c.notReachable}
              </text>
            </g>
          )}

          {/* reserve line */}
          <line x1={m.left} x2={width - m.right} y1={y(reserve)} y2={y(reserve)} className="reserve" />
          <text x={width - m.right - 2} y={y(reserve) - 5} className="tick" textAnchor="end">
            {c.reserve(reserve)}
          </text>

          {/* battery line */}
          <path d={area} className="batt-area" />
          <path d={line} className="batt-line" />

          {/* markers */}
          {pts.map((p, i) => (
            <circle key={i} cx={x(p.km)} cy={y(p.pct)} r={active === i ? 5.5 : 4} className="batt-dot" />
          ))}

          {/* end label */}
          {end && (
            <text
              x={x(end.km) - 8}
              y={pts.length > 1 && pts[pts.length - 2].pct > end.pct ? y(end.pct) + 18 : y(end.pct) - 10}
              className="end-label"
              textAnchor="end"
            >
              {end.pct}%
            </text>
          )}

          {/* hover / focus targets (bigger than the marks) */}
          {pts.map((p, i) => (
            <circle
              key={`hit${i}`}
              cx={x(p.km)}
              cy={y(p.pct)}
              r={14}
              className="hit"
              tabIndex={0}
              aria-label={`${p.label}: ${p.km} km, ${p.pct}%`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
            />
          ))}
        </svg>
        {tip && (
          <div
            className="chart-tip"
            style={{ left: tipLeft, top: tipAbove ? y(tip.pct) - 12 : y(tip.pct) + 12, transform: tipAbove ? "translate(-50%, -100%)" : "translate(-50%, 0)" }}
            role="status"
          >
            <div className="tip-title">{tip.label}</div>
            <div>
              {tip.km} km · <strong>{tip.pct}%</strong>
            </div>
          </div>
        )}
      </div>
    </figure>
  );
}
