"use client";

import Link from "next/link";
import type { Assumptions } from "../i18n";
import { useLang } from "../LangContext";

export default function AboutContent({ assumptions }: { assumptions: Assumptions }) {
  const { t } = useLang();
  return (
    <main className="container about-page">
      <Link href="/" className="more">
        ← {t.back}
      </Link>
      <h1>{t.about.title}</h1>
      <div className="about-grid">
        <div>
          <h2>{t.about.dataTitle}</h2>
          <p>{t.about.dataText}</p>
          <h2>{t.about.limitsTitle}</h2>
          <ul>
            {t.about.limits.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2>{t.about.howTitle}</h2>
          <ol>
            {t.about.how(assumptions).map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ol>
          <h2>{t.about.assumptionsTitle}</h2>
          <ul>
            {t.about.assumptions(assumptions).map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </div>
      </div>
      <p className="honest">{t.about.honest}</p>
    </main>
  );
}
