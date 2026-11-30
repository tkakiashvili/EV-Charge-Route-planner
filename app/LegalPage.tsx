"use client";

import Link from "next/link";
import { legal, type Para } from "./legal";
import { useLang } from "./LangContext";

function Text({ para }: { para: Para }) {
  return (
    <>
      {para.map((seg, i) => {
        if (typeof seg === "string") return seg;
        if (seg.href.startsWith("/"))
          return (
            <Link key={i} href={seg.href}>
              {seg.text}
            </Link>
          );
        return (
          <a key={i} href={seg.href} {...(seg.href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noreferrer" })}>
            {seg.text}
          </a>
        );
      })}
    </>
  );
}

/** Privacy Policy or Terms of Service, in the selected language. */
export default function LegalPage({ doc }: { doc: "privacy" | "terms" }) {
  const { lang, t } = useLang();
  const d = legal[lang][doc];
  return (
    <main className="container legal-page">
      <Link href="/" className="more">
        ← {t.back}
      </Link>
      <article className="legal">
        <h1>{d.title}</h1>
        <p className="muted small">{d.updated}</p>
        <p className="legal-intro">
          <Text para={d.intro} />
        </p>
        {d.sections.map((s) => (
          <section key={s.h}>
            <h2>{s.h}</h2>
            {s.lead?.map((p, i) => (
              <p key={`l${i}`}>
                <Text para={p} />
              </p>
            ))}
            {s.items && (
              <ul>
                {s.items.map((p, i) => (
                  <li key={i}>
                    <Text para={p} />
                  </li>
                ))}
              </ul>
            )}
            {s.paras?.map((p, i) => (
              <p key={`p${i}`}>
                <Text para={p} />
              </p>
            ))}
          </section>
        ))}
      </article>
    </main>
  );
}
