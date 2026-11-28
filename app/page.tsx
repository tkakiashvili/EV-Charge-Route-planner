import { getPlaces } from "@/lib/places";
import { ASSUMPTIONS } from "@/lib/simulate";
import { getStations, isUsableFastCharger } from "@/lib/stations";
import App from "./App";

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
    />
  );
}
