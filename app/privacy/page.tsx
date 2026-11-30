import type { Metadata } from "next";
import LegalPage from "../LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy | EV Charge Route",
  description: "Which personal data EV Charge Route handles, why, and where it goes.",
};

export default function PrivacyPage() {
  return <LegalPage doc="privacy" />;
}
