"use client";

import { createContext, useContext, useMemo } from "react";
import { getMessages, localePath, type Locale, type Messages } from "./index";

type Ctx = { lang: Locale; t: Messages; href: (path: string) => string };

const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({ lang, children }: { lang: Locale; children: React.ReactNode }) {
  const value = useMemo<Ctx>(
    () => ({ lang, t: getMessages(lang), href: (p: string) => localePath(lang, p) }),
    [lang],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): Ctx {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n 必须在 <I18nProvider> 内使用");
  return ctx;
}
