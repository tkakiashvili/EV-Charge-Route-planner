import { findPlace, searchPlaces } from "./places";
import { distanceKm, planRoute, type RouteResult } from "./simulate";
import { getStations } from "./stations";

/** Tool declarations sent to Gemini (Interactions API format). */
export const TOOL_DECLARATIONS = [
  {
    type: "function" as const,
    name: "list_places",
    description:
      "Search the list of places (\"City, ST\") that exist in the charging-station dataset and have at least one public, available DC fast charger. Use it to find the exact place name before planning a route.",
    parameters: {
      type: "object",
      properties: {
        query: { type: "string", description: "Part of a city name, e.g. 'portland' or 'Montréal'." },
      },
      required: ["query"],
    },
  },
  {
    type: "function" as const,
    name: "plan_route",
    description:
      "Run the deterministic charging-route simulation between two places from the dataset. Uses straight-line distance and fixed assumptions (returned in the result). Returns stops, reachability, distance, time and chargers used.",
    parameters: {
      type: "object",
      properties: {
        start: { type: "string", description: "Exact place name, e.g. 'Los Angeles, CA'." },
        destination: { type: "string", description: "Exact place name, e.g. 'San Francisco, CA'." },
        battery_percent: { type: "number", description: "Current battery level, above 0 and up to 100." },
        range_km: { type: "number", description: "Full-charge range of the car in km (50 to 1500)." },
      },
      required: ["start", "destination", "battery_percent", "range_km"],
    },
  },
  {
    type: "function" as const,
    name: "find_chargers_near",
    description:
      "Find public, available charging stations from the dataset nearest to a place (all charger levels). Returns up to 10 stations and counts within the radius.",
    parameters: {
      type: "object",
      properties: {
        place: { type: "string", description: "Exact place name, e.g. 'Denver, CO'." },
        radius_km: { type: "number", description: "Search radius in km (1 to 100). Default 25." },
      },
      required: ["place"],
    },
  },
];

type Args = Record<string, unknown>;

function listPlaces(args: Args) {
  const query = String(args.query ?? "").trim();
  if (!query) return { error: "Please give part of a city name to search for." };
  const matches = searchPlaces(query, 20);
  return {
    query,
    matches: matches.map((p) => ({ place: p.id, country: p.country, stations: p.stationCount, usableDcFastChargers: p.fastChargerCount })),
    note: matches.length === 0 ? "No place in the dataset matches this text." : undefined,
  };
}

function findChargersNear(args: Args) {
  const place = findPlace(String(args.place ?? ""));
  if (!place) return { error: `"${args.place}" is not in the list of places from the dataset.` };
  const r = args.radius_km === undefined ? 25 : Number(args.radius_km);
  if (!Number.isFinite(r) || r < 1 || r > 100) return { error: "radius_km must be between 1 and 100." };
  const near = getStations()
    .filter((s) => s.status === "E" && s.access === "public")
    .map((s) => ({ s, d: distanceKm(place.lat, place.lon, s.lat, s.lon) }))
    .filter((x) => x.d <= r)
    .sort((a, b) => a.d - b.d);
  return {
    place: place.id,
    radiusKm: r,
    distanceMeasuredFrom: "the average coordinate of all stations in this place (straight line)",
    totalPublicAvailableStations: near.length,
    withDcFast: near.filter((x) => x.s.dcFastPorts > 0).length,
    withLevel2: near.filter((x) => x.s.level2Ports > 0).length,
    nearest: near.slice(0, 10).map(({ s, d }) => ({
      name: s.name,
      address: `${s.address}, ${s.city}, ${s.state}`,
      distanceKm: Math.round(d * 10) / 10,
      dcFastPorts: s.dcFastPorts,
      level2Ports: s.level2Ports,
      level1Ports: s.level1Ports,
      connectors: s.connectors,
      network: s.network,
      accessHours: s.accessHours || "not listed",
      pricing: s.pricing || "not listed",
      dateLastConfirmed: s.dateLastConfirmed || "not listed",
    })),
  };
}

/** Runs one tool. Returns the JSON result and, for plan_route, the full route result. */
export function runTool(name: string, args: Args): { result: unknown; route?: RouteResult } {
  try {
    if (name === "list_places") return { result: listPlaces(args) };
    if (name === "find_chargers_near") return { result: findChargersNear(args) };
    if (name === "plan_route") {
      const route = planRoute({
        start: String(args.start ?? ""),
        destination: String(args.destination ?? ""),
        batteryPercent: Number(args.battery_percent),
        rangeKm: Number(args.range_km),
      });
      return { result: route, route };
    }
    return { result: { error: `Unknown tool "${name}".` } };
  } catch (e) {
    return { result: { error: `Tool failed: ${e instanceof Error ? e.message : String(e)}` } };
  }
}
