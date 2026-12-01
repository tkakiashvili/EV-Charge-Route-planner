import type { Metadata } from "next";
import { IBM_Plex_Sans, Noto_Sans_Georgian } from "next/font/google";
import AuthProvider from "./AuthProvider";
import { LangProvider } from "./LangContext";
import { SiteFooter, SiteHeader } from "./SiteChrome";
import "./globals.css";

const notoGeorgian = Noto_Sans_Georgian({
  variable: "--font-georgian",
  subsets: ["georgian"],
});

const plexSans = IBM_Plex_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "EV Charge Route",
  description: "Simulated EV charging stops for a trip, using AFDC charging-station data.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${plexSans.variable} ${notoGeorgian.variable}`} suppressHydrationWarning>
      <head>
        {/* Applies a saved light/dark choice before the first paint, so the page never flashes the wrong theme. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`,
          }}
        />
      </head>
      <body>
        <AuthProvider>
          <LangProvider>
            <SiteHeader />
            {children}
            <SiteFooter />
          </LangProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
