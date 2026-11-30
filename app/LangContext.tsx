"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { dict, type Dict, type Lang } from "./i18n";

type LangState = { lang: Lang; setLang: (l: Lang) => void; t: Dict };

const LangCtx = createContext<LangState | null>(null);

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>("en");

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return <LangCtx value={{ lang, setLang, t: dict[lang] }}>{children}</LangCtx>;
}

export function useLang(): LangState {
  const v = useContext(LangCtx);
  if (!v) throw new Error("useLang must be used inside LangProvider");
  return v;
}
