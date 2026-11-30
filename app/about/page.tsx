import type { Metadata } from "next";
import { ASSUMPTIONS } from "@/lib/simulate";
import AboutContent from "./AboutContent";

export const metadata: Metadata = {
  title: "About the data | EV Charge Route",
  description: "Data source, how the simulation works, assumptions and limits of EV Charge Route.",
};

export default function AboutPage() {
  const { corridorKm, reservePercent, chargeToPercent, chargeMinutesPerStop, averageSpeedKmh } = ASSUMPTIONS;
  return <AboutContent assumptions={{ corridorKm, reservePercent, chargeToPercent, chargeMinutesPerStop, averageSpeedKmh }} />;
}
