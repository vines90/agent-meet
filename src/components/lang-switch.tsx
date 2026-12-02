"use client";

import { usePathname } from "next/navigation";
import { LOCALE_COOKIE, localePath, stripLocale, type Locale } from "@/lib/i18n/config";
import { useI18n } from "@/lib/i18n/client";

/**
 * ZH / EN 切换：保持当前页面不变，只换语言前缀；
 * 同时写入 NEXT_LOCALE cookie，记住用户的显式选择（proxy 据此决定无前缀 URL 的语言）。
 * 使用整页跳转（<a>）而非客户端路由，确保 <html lang> 与词典同时切换。
 */
export function LangSwitch({ className = "" }: { className?: string }) {
  const { lang, t } = useI18n();
  const pathname = usePathname();
  const { path } = stripLocale(pathname);

  const items: { code: Locale; label: string }[] = [
    { code: "zh", label: t.common.langZh },
    { code: "en", label: t.common.langEn },
  ];

  function remember(code: Locale) {
    document.cookie = `${LOCALE_COOKIE}=${code}; path=/; max-age=31536000; samesite=lax`;
  }

  return (
    <div
      role="group"
      aria-label={t.common.langSwitchAria}
      className={`inline-flex items-center rounded-full border border-[#3A3C44] p-0.5 ${className}`}
      style={{ fontFamily: "var(--st-font-mono)" }}
    >
      {items.map((it) => {
        const active = it.code === lang;
        return (
          <a
            key={it.code}
            href={localePath(it.code, path) + (typeof window !== "undefined" ? window.location.search : "")}
            hrefLang={it.code === "zh" ? "zh-CN" : "en"}
            lang={it.code === "zh" ? "zh-CN" : "en"}
            aria-current={active ? "true" : undefined}
            onClick={() => remember(it.code)}
            className={`rounded-full px-2.5 py-1 text-[11px] tracking-[0.06em] transition-colors ${
              active ? "bg-lime font-semibold text-void" : "text-[#B4B6AF] hover:text-bone"
            }`}
          >
            {it.label}
          </a>
        );
      })}
    </div>
  );
}
