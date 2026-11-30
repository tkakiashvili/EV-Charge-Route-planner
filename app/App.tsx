"use client";

import Link from "next/link";
import type { RouteResult } from "@/lib/simulate";
import ChatPlanner from "./ChatPlanner";
import { Icon } from "./icons";
import type { Assumptions } from "./i18n";
import { useLang } from "./LangContext";

type Props = {
  places: string[];
  assumptions: Assumptions;
  example: RouteResult | null;
};

export default function App({ places, assumptions, example }: Props) {
  const { lang, t } = useLang();

  return (
    <main id="top">
      <section className="band">
        <div className="band-inner">
          <h1>{t.hero.title}</h1>
          <p>{t.hero.text}</p>
          <ul className="chips">
            {t.chips(assumptions).map((c) => (
              <li key={c.label} className="chip">
                <Icon name={c.icon} size={22} />
                <span>
                  <strong>{c.value}</strong>
                  <small>{c.label}</small>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="container" id="planner">
        <ChatPlanner places={places} lang={lang} t={t} example={example} />

        <Link href="/survey" className="callout">
          <span className="callout-icon">
            <Icon name="car" size={22} />
          </span>
          <span className="callout-text">{t.callout.text}</span>
          <span className="callout-link">{t.callout.link} →</span>
        </Link>

        <section className="how" aria-labelledby="how-title">
          <h2 id="how-title">{t.how.title}</h2>
          <ol className="steps">
            {t.how.steps(assumptions).map((s, i) => (
              <li key={s.text} className="step">
                <span className="step-icon">
                  <Icon name={s.icon} size={26} />
                  <span className="step-num">{i + 1}</span>
                </span>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="limits" aria-labelledby="limits-title">
          <h2 id="limits-title">{t.limitsShort.title}</h2>
          <ul className="limit-grid">
            {t.limitsShort.items.map((l) => (
              <li key={l.text}>
                <span className="limit-icon">
                  <Icon name={l.icon} size={20} />
                </span>
                {l.text}
              </li>
            ))}
          </ul>
          <Link href="/about" className="more">
            {t.limitsShort.more} →
          </Link>
        </section>
      </div>
    </main>
  );
}
