import { findPlace, type Place } from "./places";
import { getStations, isUsableFastCharger, type Station } from "./stations";

/** Default assumptions. These are NOT from the dataset. */
export const ASSUMPTIONS = {
  corridorKm: 15, // chargers this far from the straight line count as "on the route"
  reservePercent: 10, // battery never planned to go below this
  chargeToPercent: 80, // each stop charges up to this level
  chargeMinutesPerStop: 30, // assumed time for one charging stop
  averageSpeedKmh: 90, // assumed average driving speed
  chargerType: "Public DC fast chargers with status 'available' (E) only",
  distance: "Straight-line (great-circle) distance, not real roads",
};

const R = 6371; // Earth radius in km
const rad = (d: number) => (d * Math.PI) / 180;

export function distanceKm(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const dLat = rad(bLat - aLat);
  const dLon = rad(bLon - aLon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function bearing(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const y = Math.sin(rad(bLon - aLon)) * Math.cos(rad(bLat));
  const x = Math.cos(rad(aLat)) * Math.sin(rad(bLat)) - Math.sin(rad(aLat)) * Math.cos(rad(bLat)) * Math.cos(rad(bLon - aLon));
  return Math.atan2(y, x);
}

export type RouteInput = {
  start: string;
  destination: string;
  batteryPercent: number;
  rangeKm: number;
};

export type Stop = {
  order: number;
  stationId: string;
  name: string;
  address: string;
  city: string;
  state: string;
  lat: number;
  lon: number;
  network: string;
  dcFastPorts: number;
  connectors: string[];
  accessHours: string;
  legKm: number; // straight-line km from previous point
  kmFromStart: number; // km driven so far
  arrivalBatteryPercent: number;
  departureBatteryPercent: number;
  chargeMinutes: number;
};

export type RouteResult =
  | { ok: false; error: string }
  | {
      ok: true;
      start: Place;
      destination: Place;
      directDistanceKm: number;
      startBatteryPercent: number;
      reachable: boolean;
      stops: Stop[];
      chargersUsed: number;
      chargersInCorridor: number;
      plannedDistanceKm: number; // km driven in the plan (to destination, or to where it gets stuck)
      drivingMinutes: number;
      chargingMinutes: number;
      totalMinutes: number;
      arrivalBatteryPercent: number | null;
      stuckAfterKm: number | null; // when unreachable: km driven before no further charger is reachable
      remainingKmWhenStuck: number | null; // when unreachable: straight-line km left to destination
      message: string;
      assumptions: typeof ASSUMPTIONS;
    };

const round1 = (n: number) => Math.round(n * 10) / 10;

export function planRoute(input: RouteInput): RouteResult {
  const { batteryPercent, rangeKm } = input;
  if (!input.start?.trim() || !input.destination?.trim()) return { ok: false, error: "Start and destination are required." };
  const start = findPlace(input.start);
  if (!start) return { ok: false, error: `Start "${input.start}" is not in the list of places from the dataset.` };
  const destination = findPlace(input.destination);
  if (!destination) return { ok: false, error: `Destination "${input.destination}" is not in the list of places from the dataset.` };
  if (start.id === destination.id) return { ok: false, error: "Start and destination must be different places." };
  if (!Number.isFinite(batteryPercent) || batteryPercent <= 0 || batteryPercent > 100)
    return { ok: false, error: "Current battery must be a number above 0 and up to 100 (%)." };
  if (!Number.isFinite(rangeKm) || rangeKm < 50 || rangeKm > 1500)
    return { ok: false, error: "Full-charge range must be a number between 50 and 1500 km." };

  const A = ASSUMPTIONS;
  const total = distanceKm(start.lat, start.lon, destination.lat, destination.lon);
  const routeBearing = bearing(start.lat, start.lon, destination.lat, destination.lon);

  // Chargers inside the corridor, with their position along the line.
  const corridor: { s: Station; along: number }[] = [];
  for (const s of getStations()) {
    if (!isUsableFastCharger(s)) continue;
    const d13 = distanceKm(start.lat, start.lon, s.lat, s.lon);
    if (d13 > total + A.corridorKm) continue;
    const diff = bearing(start.lat, start.lon, s.lat, s.lon) - routeBearing;
    const cross = Math.asin(Math.sin(d13 / R) * Math.sin(diff)) * R;
    if (Math.abs(cross) > A.corridorKm) continue;
    let along = Math.acos(Math.min(1, Math.cos(d13 / R) / Math.cos(cross / R))) * R;
    if (Math.cos(diff) < 0) along = -along;
    if (along < 0 || along > total) continue;
    corridor.push({ s, along });
  }

  const stops: Stop[] = [];
  let lat = start.lat;
  let lon = start.lon;
  let along = 0;
  let battery = batteryPercent;
  let driven = 0;
  let reachable = false;
  let arrivalBatteryPercent: number | null = null;

  while (true) {
    const usableKm = ((battery - A.reservePercent) / 100) * rangeKm;
    const toDest = distanceKm(lat, lon, destination.lat, destination.lon);
    if (usableKm >= toDest) {
      driven += toDest;
      arrivalBatteryPercent = round1(battery - (toDest / rangeKm) * 100);
      reachable = true;
      break;
    }
    // Farthest charger ahead that is reachable with the current battery.
    let best: { s: Station; along: number; leg: number } | null = null;
    for (const c of corridor) {
      if (c.along <= along) continue;
      const leg = distanceKm(lat, lon, c.s.lat, c.s.lon);
      if (leg > usableKm) continue;
      if (!best || c.along > best.along || (c.along === best.along && c.s.dcFastPorts > best.s.dcFastPorts))
        best = { ...c, leg };
    }
    if (!best) break;
    const arrival = battery - (best.leg / rangeKm) * 100;
    if (arrival >= A.chargeToPercent) break; // charging there would not add range
    driven += best.leg;
    stops.push({
      order: stops.length + 1,
      stationId: best.s.id,
      name: best.s.name,
      address: best.s.address,
      city: best.s.city,
      state: best.s.state,
      lat: best.s.lat,
      lon: best.s.lon,
      network: best.s.network,
      dcFastPorts: best.s.dcFastPorts,
      connectors: best.s.connectors,
      accessHours: best.s.accessHours,
      legKm: round1(best.leg),
      kmFromStart: round1(driven),
      arrivalBatteryPercent: round1(arrival),
      departureBatteryPercent: A.chargeToPercent,
      chargeMinutes: A.chargeMinutesPerStop,
    });
    lat = best.s.lat;
    lon = best.s.lon;
    along = best.along;
    battery = A.chargeToPercent;
  }

  const drivingMinutes = Math.round((driven / A.averageSpeedKmh) * 60);
  const chargingMinutes = stops.length * A.chargeMinutesPerStop;
  const remaining = reachable ? null : round1(distanceKm(lat, lon, destination.lat, destination.lon));

  let message: string;
  if (reachable) {
    message = stops.length === 0
      ? "Destination is reachable without charging (under the assumptions)."
      : `Destination is reachable with ${stops.length} charging stop(s) (under the assumptions).`;
  } else if (corridor.length === 0) {
    message = `Destination is NOT reachable: there are no public, available DC fast chargers within ${A.corridorKm} km of the straight line, and the battery is not enough for the whole distance.`;
  } else {
    message = `Destination is NOT reachable: after ${round1(driven)} km no further charger in the corridor is within range. ${remaining} km (straight line) would remain.`;
  }

  return {
    ok: true,
    start,
    destination,
    directDistanceKm: round1(total),
    startBatteryPercent: batteryPercent,
    reachable,
    stops,
    chargersUsed: stops.length,
    chargersInCorridor: corridor.length,
    plannedDistanceKm: round1(driven),
    drivingMinutes,
    chargingMinutes,
    totalMinutes: drivingMinutes + chargingMinutes,
    arrivalBatteryPercent,
    stuckAfterKm: reachable ? null : round1(driven),
    remainingKmWhenStuck: remaining,
    message,
    assumptions: A,
  };
}
