"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useRef, useState } from "react";
import type { RouteResult } from "@/lib/simulate";
import type { Dict } from "./i18n";

type OkRoute = Extract<RouteResult, { ok: true }>;

const FLAG =
  '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M6 21V3.5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M6 4h12l-2.5 4L18 12H6z" fill="currentColor"/></svg>';

function marker(kind: "start" | "stop" | "end" | "stuck", label = "") {
  const inner = kind === "end" ? FLAG : kind === "stuck" ? "!" : label;
  return L.divIcon({
    className: "mk-wrap",
    html: `<span class="mk mk-${kind}">${inner}</span>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}

/** Tooltip built with textContent, so station names are never parsed as HTML. */
function tip(title: string, sub?: string) {
  const el = document.createElement("div");
  const b = document.createElement("strong");
  b.textContent = title;
  el.appendChild(b);
  if (sub) {
    const s = document.createElement("div");
    s.textContent = sub;
    el.appendChild(s);
  }
  return el;
}

export default function RouteMap({ route, t }: { route: OkRoute; t: Dict }) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const fittedRoute = useRef<OkRoute | null>(null);
  // Changes when the light/dark theme changes, so the lines are redrawn in the new colors.
  const [themeTick, setThemeTick] = useState(0);

  useEffect(() => {
    const bump = () => setThemeTick((n) => n + 1);
    const observer = new MutationObserver(bump);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", bump);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", bump);
    };
  }, []);

  useEffect(() => {
    if (!box.current) return;
    const m = L.map(box.current, { scrollWheelZoom: false, zoomControl: false });
    // Zoom buttons bottom-right, so the info chips can sit at the top-left of the map.
    L.control.zoom({ position: "bottomright" }).addTo(m);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(m);
    map.current = m;
    layer.current = L.layerGroup().addTo(m);
    return () => {
      m.remove();
      map.current = null;
      layer.current = null;
      fittedRoute.current = null;
    };
  }, []);

  useEffect(() => {
    const m = map.current;
    const g = layer.current;
    if (!m || !g || !box.current) return;
    g.clearLayers();
    const css = getComputedStyle(box.current);
    const accent = css.getPropertyValue("--accent").trim() || "#009689";
    const error = css.getPropertyValue("--error").trim() || "#b42318";
    const s = t.summary;

    const start: L.LatLngTuple = [route.start.lat, route.start.lon];
    const dest: L.LatLngTuple = [route.destination.lat, route.destination.lon];
    const driven: L.LatLngTuple[] = [start, ...route.stops.map((st): L.LatLngTuple => [st.lat, st.lon])];
    const last = driven[driven.length - 1];

    if (route.reachable) {
      L.polyline([...driven, dest], { color: accent, weight: 5, opacity: 0.9 }).addTo(g);
    } else {
      if (driven.length > 1) L.polyline(driven, { color: accent, weight: 5, opacity: 0.9 }).addTo(g);
      L.polyline([last, dest], { color: error, weight: 4, opacity: 0.85, dashArray: "8 8" }).addTo(g);
    }

    L.marker(start, { icon: marker("start") })
      .bindTooltip(tip(`${s.startLabel}: ${route.start.id}`, s.startWith(route.startBatteryPercent)))
      .addTo(g);
    for (const st of route.stops) {
      L.marker([st.lat, st.lon], { icon: marker("stop", String(st.order)) })
        .bindTooltip(tip(`${st.order}. ${st.name}`, `${s.fromStart(st.kmFromStart)} · ${st.arrivalBatteryPercent}% → ${st.departureBatteryPercent}%`))
        .addTo(g);
    }
    if (!route.reachable) {
      L.marker(last, { icon: marker("stuck"), zIndexOffset: 500 })
        .bindTooltip(tip(s.stuckLabel, s.stuckText(route.remainingKmWhenStuck ?? 0)))
        .addTo(g);
    }
    L.marker(dest, { icon: marker("end") })
      .bindTooltip(
        tip(
          `${s.destLabel}: ${route.destination.id}`,
          route.arrivalBatteryPercent !== null ? s.arriveWith(route.arrivalBatteryPercent) : undefined,
        ),
      )
      .addTo(g);

    // Zoom to the trip only when the trip itself changes, not when only the colors or language change.
    if (fittedRoute.current !== route) {
      m.fitBounds(L.latLngBounds([...driven, dest]), { padding: [36, 36], maxZoom: 11 });
      fittedRoute.current = route;
    }
  }, [route, t, themeTick]);

  return <div ref={box} className="map" role="region" aria-label={t.summary.map.aria} />;
}
