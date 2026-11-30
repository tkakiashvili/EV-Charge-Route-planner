import type { Metadata } from "next";
import LegalPage from "../LegalPage";

export const metadata: Metadata = {
  title: "Terms of Service | EV Charge Route",
  description: "The terms for using EV Charge Route, a free student project.",
};

export default function TermsPage() {
  return <LegalPage doc="terms" />;
}
