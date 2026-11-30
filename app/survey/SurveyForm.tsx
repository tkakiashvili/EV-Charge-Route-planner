"use client";

import { useState } from "react";
import { useLang } from "../LangContext";
import { saveToSheet } from "../save";

const FREQ_KEYS = ["weekly", "monthly", "few_per_year", "rarely"];

export default function SurveyForm() {
  const { lang, t } = useLang();
  const s = t.survey;
  const [q1, setQ1] = useState("");
  const [q2, setQ2] = useState("");
  const [q3, setQ3] = useState("");
  const [q4, setQ4] = useState("");
  const [q5, setQ5] = useState("");
  const [consent, setConsent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (![q1, q2, q3, q4, q5].some((a) => a.trim())) return setError("empty");
    if (!consent) return setError("no_consent");
    setError(null);
    setSending(true);
    const err = await saveToSheet({ kind: "survey", language: lang, q1, q2, q3, q4, q5, consent });
    setSending(false);
    if (err) return setError(err);
    setDone(true);
  }

  function reset() {
    setQ1("");
    setQ2("");
    setQ3("");
    setQ4("");
    setQ5("");
    setConsent(false);
    setDone(false);
  }

  const textQ = (n: number, label: string, value: string, set: (v: string) => void) => (
    <li className="q">
      <span className="q-num">{n}</span>
      <label className="q-body">
        <span className="q-label">{label}</span>
        <textarea value={value} onChange={(e) => set(e.target.value)} placeholder={s.placeholder} rows={3} maxLength={1000} />
      </label>
    </li>
  );

  return (
    <main className="container survey-page">
      <div className="panel survey">
        <h1>{s.title}</h1>
        <p className="muted">{s.intro}</p>

        {done ? (
          <div className="saved" role="status">
            <p>{s.done}</p>
            <button type="button" className="secondary" onClick={reset}>
              {s.again}
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate>
            <ol className="questions">
              {textQ(1, s.q1, q1, setQ1)}
              {textQ(2, s.q2, q2, setQ2)}
              <li className="q">
                <span className="q-num">3</span>
                <fieldset className="q-body">
                  <legend className="q-label">{s.q3}</legend>
                  <div className="choices">
                    {FREQ_KEYS.map((k) => (
                      <label key={k} className={q3 === k ? "choice on" : "choice"}>
                        <input type="radio" name="q3" value={k} checked={q3 === k} onChange={() => setQ3(k)} />
                        {s.freq[k]}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </li>
              {textQ(4, s.q4, q4, setQ4)}
              {textQ(5, s.q5, q5, setQ5)}
            </ol>

            <label className="consent">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              <span>{s.consent}</span>
            </label>

            {error && (
              <p className="error" role="alert">
                {t.saveErrors[error] || t.saveErrors.save_failed}
              </p>
            )}
            <button type="submit" className="primary" disabled={sending}>
              {sending ? s.sending : s.submit}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
