import type { Metadata } from "next";
import { Suspense } from "react";
import SignInCard from "./SignInCard";

export const metadata: Metadata = {
  title: "Sign in | EV Charge Route",
  description: "Sign in with Google to use EV Charge Route.",
};

export default function SignInPage() {
  return (
    <main className="container signin-page">
      <Suspense fallback={<div className="panel signin" />}>
        <SignInCard />
      </Suspense>
    </main>
  );
}
