import { getPlaces } from "@/lib/places";
import { ASSUMPTIONS, planRoute } from "@/lib/simulate";
import { getStations, isUsableFastCharger } from "@/lib/stations";
import App, { type Example } from "./App";

// Real simulation results shown on the page: one reachable trip and one that runs out of chargers.
const REACHABLE = { start: "Dallas, TX", destination: "Houston, TX", batteryPercent: 80, rangeKm: 350 };
const NOT_REACHABLE = { start: "Los Angeles, CA", destination: "San Francisco, CA", batteryPercent: 80, rangeKm: 400 };

function example(input: typeof REACHABLE): Example | null {
  const route = planRoute(input);
  return route.ok ? { route, range: input.rangeKm } : null;
}

export default function Home() {
  const places = getPlaces().map((p) => p.id);
  const stations = getStations();
  const stats = {
    stations: stations.length,
    fast: stations.filter(isUsableFastCharger).length,
    places: places.length,
  };
  const { corridorKm, reservePercent, chargeToPercent, chargeMinutesPerStop, averageSpeedKmh } = ASSUMPTIONS;
  return (
    <App
      places={places}
      stats={stats}
      assumptions={{ corridorKm, reservePercent, chargeToPercent, chargeMinutesPerStop, averageSpeedKmh }}
      examples={{ ok: example(REACHABLE), stuck: example(NOT_REACHABLE) }}
    />
  );
}
