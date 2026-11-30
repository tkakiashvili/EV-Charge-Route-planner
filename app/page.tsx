import { getPlaces } from "@/lib/places";
import { ASSUMPTIONS, planRoute } from "@/lib/simulate";
import App from "./App";

export default function Home() {
  const places = getPlaces().map((p) => p.id);
  const { corridorKm, reservePercent, chargeToPercent, chargeMinutesPerStop, averageSpeedKmh } = ASSUMPTIONS;
  // Real simulation result shown before the user plans their own trip.
  const example = planRoute({ start: "Dallas, TX", destination: "Houston, TX", batteryPercent: 80, rangeKm: 350 });
  return (
    <App
      places={places}
      assumptions={{ corridorKm, reservePercent, chargeToPercent, chargeMinutesPerStop, averageSpeedKmh }}
      example={example.ok ? example : null}
    />
  );
}
