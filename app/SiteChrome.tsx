"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useLang } from "./LangContext";
import ThemeToggle from "./ThemeToggle";

function Logo() {
  return (
    <svg className="logo" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">
      <rect x="1" y="1" width="30" height="30" rx="9" fill="var(--accent)" />
      <path d="M18 5 9 18h6l-2 9 10-14h-6l1-8z" fill="var(--accent-text)" />
    </svg>
  );
}

export function SiteHeader() {
  const { lang, setLang, t } = useLang();
  const path = usePathname();
  const { data: session } = useSession();
  const signedIn = !!session?.user && path !== "/signin";
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="brand">
          <Logo />
          <span>EV Charge Route</span>
        </Link>
        <nav className="nav">
          {signedIn && (
            <>
              <Link href="/" className={path === "/" ? "current" : ""}>
                {t.nav.planner}
              </Link>
              <Link href="/survey" className={path === "/survey" ? "current" : ""}>
                {t.nav.survey}
              </Link>
              <Link href="/about" className={path === "/about" ? "current" : ""}>
                {t.nav.about}
              </Link>
            </>
          )}
        </nav>
        <div className="header-right">
          {signedIn && (
            <div className="user">
              {session.user?.image && <img src={session.user.image} alt="" width={28} height={28} referrerPolicy="no-referrer" />}
              <span className="user-name">{session.user?.name || session.user?.email}</span>
              <button type="button" className="signout" onClick={() => signOut({ redirectTo: "/signin" })}>
                {t.auth.signOut}
              </button>
            </div>
          )}
          <ThemeToggle />
          <div className="lang-toggle" role="group" aria-label="Language">
            <button type="button" className={lang === "en" ? "active" : ""} aria-pressed={lang === "en"} onClick={() => setLang("en")}>
              EN
            </button>
            <button type="button" className={lang === "ka" ? "active" : ""} aria-pressed={lang === "ka"} onClick={() => setLang("ka")}>
              ქა
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const { t } = useLang();
  return (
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
        <p className="footer-links">
          <Link href="/privacy">{t.footer.privacy}</Link>
          <Link href="/terms">{t.footer.terms}</Link>
        </p>
      </div>
    </footer>
  );
}
