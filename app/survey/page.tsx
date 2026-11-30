import type { Metadata } from "next";
import SurveyForm from "./SurveyForm";

export const metadata: Metadata = {
  title: "Survey | EV Charge Route",
  description: "Five short questions about planning charging stops on longer EV trips.",
};

export default function SurveyPage() {
  return <SurveyForm />;
}
