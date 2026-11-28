import { getStations, isUsableFastCharger } from "./stations";

export type Place = {
  id: string; // "City, ST"
  city: string;
  state: string;
  country: string;
  lat: number; // average of all station coordinates in this city
  lon: number;
  stationCount: number;
  fastChargerCount: number;
};

let cache: Place[] | null = null;

/** Lowercase and remove accents, so "Montréal" and "Montreal" match. */
const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();

export function getPlaces(): Place[] {
  if (cache) return cache;
  const groups = new Map<
    string,
    { names: Map<string, number>; state: string; country: string; latSum: number; lonSum: number; n: number; fast: number }
  >();
  for (const s of getStations()) {
    const key = `${norm(s.city)}|${s.state}`;
    let g = groups.get(key);
    if (!g) {
      g = { names: new Map(), state: s.state, country: s.country, latSum: 0, lonSum: 0, n: 0, fast: 0 };
      groups.set(key, g);
    }
    g.names.set(s.city, (g.names.get(s.city) || 0) + 1);
    g.latSum += s.lat;
    g.lonSum += s.lon;
    g.n++;
    if (isUsableFastCharger(s)) g.fast++;
  }
  const places: Place[] = [];
  for (const g of groups.values()) {
    if (g.fast === 0) continue;
    // Use the most common spelling of the city name.
    const city = [...g.names.entries()].sort((a, b) => b[1] - a[1])[0][0];
    places.push({
      id: `${city}, ${g.state}`,
      city,
      state: g.state,
      country: g.country,
      lat: g.latSum / g.n,
      lon: g.lonSum / g.n,
      stationCount: g.n,
      fastChargerCount: g.fast,
    });
  }
  places.sort((a, b) => a.id.localeCompare(b.id));
  cache = places;
  return places;
}

export function findPlace(id: string): Place | undefined {
  const q = norm(id);
  return getPlaces().find((p) => norm(p.id) === q);
}

export function searchPlaces(query: string, limit = 20): Place[] {
  const q = norm(query);
  if (!q) return [];
  return getPlaces()
    .filter((p) => norm(p.id).includes(q))
    .slice(0, limit);
}
