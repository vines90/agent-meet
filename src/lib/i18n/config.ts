/**
 * 轻量 i18n 配置（零依赖，纯函数，可在 proxy / 服务端 / 客户端共用）。
 *
 * 路由策略：中文为默认语言，保持原 URL 不变（/、/docs、/live/xxx）；
 * 英文走 /en 前缀（/en、/en/docs、/en/live/xxx）。
 */
export const LOCALES = ["zh", "en"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "zh";
export const LOCALE_COOKIE = "NEXT_LOCALE";

/** 站点对外的语言标识（html lang / hreflang） */
export const HTML_LANG: Record<Locale, string> = { zh: "zh-CN", en: "en" };
export const OG_LOCALE: Record<Locale, string> = { zh: "zh_CN", en: "en_US" };
export const SITE_URL = "https://agent-meeting.steplan.ai";

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** 把形如 /en/docs 的路径拆成 locale 与不带前缀的路径 */
export function stripLocale(pathname: string): { locale: Locale | null; path: string } {
  const seg = pathname.split("/")[1] ?? "";
  if (isLocale(seg)) {
    const rest = pathname.slice(seg.length + 1);
    return { locale: seg, path: rest === "" ? "/" : rest };
  }
  return { locale: null, path: pathname || "/" };
}

/**
 * 生成带语言前缀的站内路径。
 * - 默认语言（zh）不加前缀；
 * - "#hash" 与外链原样返回；
 * - 支持 "/#hash" 这类根路径变体。
 */
export function localePath(lang: Locale, path: string): string {
  if (!path.startsWith("/") || lang === DEFAULT_LOCALE) return path;
  if (path === "/") return `/${lang}`;
  if (path[1] === "?" || path[1] === "#") return `/${lang}${path.slice(1)}`;
  return `/${lang}${path}`;
}

/** 解析 Accept-Language：首选 zh* → zh；其它任何语言 → en；缺省 → null */
export function parseAcceptLanguage(header: string | null | undefined): Locale | null {
  if (!header) return null;
  const first = header.split(",")[0]?.split(";")[0]?.trim().toLowerCase();
  if (!first || first === "*") return null;
  return first.startsWith("zh") ? "zh" : "en";
}

/** 当 URL 未显式带语言前缀时，决定应使用的语言：cookie（用户显式选择）> 浏览器语言 > 默认 */
export function pickLocale(input: {
  cookie?: string | null;
  acceptLanguage?: string | null;
}): Locale {
  if (isLocale(input.cookie)) return input.cookie;
  return parseAcceptLanguage(input.acceptLanguage) ?? DEFAULT_LOCALE;
}

/** 轻量模板替换：fmt("共 {n} 段", { n: 3 }) */
export function fmt(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

/**
 * 默认说话人在数据库里固定存 "说话人N"（语言无关的稳定标识，便于改名/合并/声纹匹配），
 * 展示时再按当前语言本地化。
 */
export const SPEAKER_RAW = (n: number) => `说话人${n}`;

export function speakerLabel(raw: string | null | undefined, lang: Locale): string {
  if (!raw) return lang === "en" ? "Speaker" : "说话人";
  const m = /^说话人(\d+)$/.exec(raw);
  if (m && lang === "en") return `Speaker ${m[1]}`;
  return raw;
}

/** 用户（或 Agent）输入的 "Speaker 2" 归一成库内标识 "说话人2" */
export function normalizeSpeakerInput(name: string): string {
  const m = /^speaker\s*(\d+)$/i.exec(name.trim());
  return m ? SPEAKER_RAW(Number(m[1])) : name.trim();
}
