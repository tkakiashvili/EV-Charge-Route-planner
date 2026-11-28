"use client";

import { useEffect, useState } from "react";
import ChatPlanner from "./ChatPlanner";
import { dict, type Assumptions, type Lang } from "./i18n";

type Props = {
  places: string[];
  stats: { stations: number; fast: number; places: number };
  assumptions: Assumptions;
};

function Logo() {
  return (
    <svg className="logo" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">
      <rect x="1" y="1" width="30" height="30" rx="9" fill="var(--accent)" />
      <path d="M18 5 9 18h6l-2 9 10-14h-6l1-8z" fill="var(--accent-text)" />
    </svg>
  );
}

export default function App({ places, stats, assumptions }: Props) {
  const [lang, setLang] = useState<Lang>("en");
  const t = dict[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <a href="#top" className="brand">
            <Logo />
            <span>EV Charge Route</span>
          </a>
          <nav className="nav">
            <a href="#planner">{t.nav.planner}</a>
            <a href="#about">{t.nav.about}</a>
            <div className="lang-toggle" role="group" aria-label="Language">
              <button type="button" className={lang === "en" ? "active" : ""} aria-pressed={lang === "en"} onClick={() => setLang("en")}>
                EN
              </button>
              <button type="button" className={lang === "ka" ? "active" : ""} aria-pressed={lang === "ka"} onClick={() => setLang("ka")}>
                ქა
              </button>
            </div>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-inner">
            <span className="pill">{t.hero.badge}</span>
            <h1>{t.hero.title}</h1>
            <p>{t.hero.text}</p>
            <a className="cta" href="#planner">{t.hero.cta}</a>
            <div className="hero-stats">
              {t.hero.stats(stats).map((s) => (
                <div key={s.label} className="hero-stat">
                  <strong>{s.value}</strong>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="container">
          <p className="notice" id="planner">{t.notice(assumptions)}</p>
          <ChatPlanner places={places} lang={lang} t={t} />

          <section className="card about" id="about">
            <h2>{t.about.title}</h2>
            <div className="about-grid">
              <div>
                <h3>{t.about.dataTitle}</h3>
                <p>{t.about.dataText}</p>
                <h3>{t.about.limitsTitle}</h3>
                <ul>
                  {t.about.limits.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3>{t.about.howTitle}</h3>
                <ol>
                  {t.about.how(assumptions).map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ol>
                <h3>{t.about.assumptionsTitle}</h3>
                <ul>
                  {t.about.assumptions(assumptions).map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="honest">{t.about.honest}</p>
          </section>
        </div>
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="brand small">
            <Logo />
            <span>EV Charge Route</span>
          </div>
          <p>
            {t.footer.source}{" "}
            <a href="https://afdc.energy.gov/data_download/new" target="_blank" rel="noreferrer">
              afdc.energy.gov/data_download/new
            </a>
          </p>
          <p>
            <strong>{t.footer.downloaded}</strong> {t.footer.sim}
          </p>
        </div>
      </footer>
    </>
  );
}
