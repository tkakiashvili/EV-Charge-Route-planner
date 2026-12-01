"use client";

import Link from "next/link";
import { Icon } from "./icons";
import { useLang } from "./LangContext";

/** Shown for any address that does not exist on the site. */
export default function NotFound() {
  const { t } = useLang();
  const n = t.notFound;
  return (
    <main className="container notfound-page">
      <div className="notfound">
        <span className="notfound-icon">
          <Icon name="pin" size={30} />
        </span>
        <p className="notfound-code">404</p>
        <h1>{n.title}</h1>
        <p className="muted">{n.text}</p>
        <div className="notfound-actions">
          <Link href="/" className="btn-primary">
            {n.home}
          </Link>
          <Link href="/about" className="notfound-link">
            {n.about}
          </Link>
        </div>
      </div>
    </main>
  );
}
