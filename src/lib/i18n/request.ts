import { isLocale, LOCALE_COOKIE, parseAcceptLanguage, DEFAULT_LOCALE, type Locale } from "./config";

function readCookie(header: string | null, name: string): string | null {
  if (!header) return null;
  for (const part of header.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}

/**
 * Route Handler 用：解析当前请求应使用的语言。
 * 优先级：?lang= > x-locale 头 > NEXT_LOCALE cookie（页面访问时由 proxy 写入）> Accept-Language > 默认 zh。
 * 带 Bearer 密钥的 API / MCP 客户端没有 cookie，默认仍是中文，保持向后兼容；
 * 需要英文时传 ?lang=en 或 x-locale: en 即可。
 */
export function requestLocale(req: Request): Locale {
  const url = new URL(req.url);
  const q = url.searchParams.get("lang");
  if (isLocale(q)) return q;
  const h = req.headers.get("x-locale");
  if (isLocale(h)) return h;
  const c = readCookie(req.headers.get("cookie"), LOCALE_COOKIE);
  if (isLocale(c)) return c;
  return parseAcceptLanguage(req.headers.get("accept-language")) ?? DEFAULT_LOCALE;
}
