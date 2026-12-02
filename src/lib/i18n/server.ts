import { lang as rootLang } from "next/root-params";
import { notFound } from "next/navigation";
import { getMessages, isLocale, localePath, type Locale, type Messages } from "./index";

/** Server Component 内读取当前语言（来自 app/[lang] 根参数，无需层层传 props） */
export async function getLang(): Promise<Locale> {
  const raw = await rootLang();
  if (!isLocale(raw)) notFound();
  return raw;
}

export async function getI18n(): Promise<{
  lang: Locale;
  t: Messages;
  href: (path: string) => string;
}> {
  const lang = await getLang();
  return { lang, t: getMessages(lang), href: (p: string) => localePath(lang, p) };
}
