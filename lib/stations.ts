import fs from "node:fs";
import path from "node:path";
import Papa from "papaparse";

export const CSV_FILE = "alt_fuel_stations (Nov 27 2026).csv";
export const CSV_PATH = path.join(process.cwd(), "data", CSV_FILE);

export type Station = {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  lat: number;
  lon: number;
  status: string; // E = available, T = temporarily unavailable, P = planned
  access: string; // public | private
  level1Ports: number;
  level2Ports: number;
  dcFastPorts: number;
  connectors: string[];
  network: string;
  accessHours: string;
  pricing: string;
  dateLastConfirmed: string;
};

type Row = Record<string, string>;

const num = (v: string | undefined) => {
  const n = Number(v);
  return v && Number.isFinite(n) ? n : 0;
};

function load(): Station[] {
  const text = fs.readFileSync(CSV_PATH, "utf8");
  const parsed = Papa.parse<Row>(text, { header: true, skipEmptyLines: true });
  const stations: Station[] = [];
  for (const r of parsed.data) {
    const lat = Number(r["Latitude"]);
    const lon = Number(r["Longitude"]);
    if (!r["Latitude"] || !r["Longitude"] || !Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    stations.push({
      id: r["ID"],
      name: r["Station Name"],
      address: r["Street Address"],
      city: r["City"].trim(),
      state: r["State"].trim(),
      zip: r["ZIP"],
      country: r["Country"],
      lat,
      lon,
      status: r["Status Code"],
      access: r["Access Code"],
      level1Ports: num(r["EV Level1 EVSE Num"]),
      level2Ports: num(r["EV Level2 EVSE Num"]),
      dcFastPorts: num(r["EV DC Fast Count"]),
      connectors: (r["EV Connector Types"] || "").split(" ").filter(Boolean),
      network: r["EV Network"],
      accessHours: r["Access Days Time"],
      pricing: r["EV Pricing"],
      dateLastConfirmed: r["Date Last Confirmed"],
    });
  }
  return stations;
}

let cache: Station[] | null = null;

export function getStations(): Station[] {
  if (!cache) cache = load();
  return cache;
}

/** Stations the simulation may use as charging stops. */
export function isUsableFastCharger(s: Station): boolean {
  return s.status === "E" && s.access === "public" && s.dcFastPorts > 0;
}
