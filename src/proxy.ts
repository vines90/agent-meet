import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { DEFAULT_LOCALE, LOCALE_COOKIE, pickLocale, stripLocale } from "@/lib/i18n/config";

/**
 * 语言路由：
 * - /en/...        英文，原样放行
 * - /zh/...        规范化：301 到无前缀的 /...（中文是默认语言，避免两个 URL 同一内容）
 * - /...（无前缀） 按 cookie（用户显式选择）> Accept-Language 决定：
 *                    · en → 307 到 /en/...
 *                    · zh → 内部 rewrite 到 /zh/...（浏览器地址栏仍是原 URL）
 *
 * API（/api）与静态资源不经过本代理（见 matcher）。
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const { locale, path } = stripLocale(pathname);

  if (locale === "en") return NextResponse.next();

  if (locale === "zh") {
    const url = request.nextUrl.clone();
    url.pathname = path;
    return NextResponse.redirect(url, 308);
  }

  const chosen = pickLocale({
    cookie: request.cookies.get(LOCALE_COOKIE)?.value,
    acceptLanguage: request.headers.get("accept-language"),
  });

  if (chosen !== DEFAULT_LOCALE) {
    const url = request.nextUrl.clone();
    url.pathname = `/${chosen}${path === "/" ? "" : path}`;
    url.search = search;
    const res = NextResponse.redirect(url, 307);
    res.headers.append("Vary", "Accept-Language, Cookie");
    return res;
  }

  const url = request.nextUrl.clone();
  url.pathname = `/${DEFAULT_LOCALE}${path === "/" ? "" : path}`;
  const res = NextResponse.rewrite(url);
  res.headers.append("Vary", "Accept-Language, Cookie");
  return res;
}

export const config = {
  // 跳过 API、Next 内部资源、品牌静态目录，以及任何带扩展名的文件（robots.txt / sitemap.xml / *.js / *.svg ...）
  matcher: ["/((?!api|_next|brand|mcp-app|.*\\..*).*)"],
};
