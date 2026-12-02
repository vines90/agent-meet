"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useI18n } from "@/lib/i18n/client";
import { stripLocale } from "@/lib/i18n/config";
import { LangSwitch } from "@/components/lang-switch";
import { BookOpen, KeyRound, LayoutDashboard, LogOut, Webhook } from "lucide-react";

const NAV = [
  { href: "/dashboard", key: "navMeetings", icon: LayoutDashboard },
  { href: "/keys", key: "navKeys", icon: KeyRound },
  { href: "/webhooks", key: "navWebhooks", icon: Webhook },
  { href: "/docs", key: "navDocs", icon: BookOpen },
] as const;

function Mark({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} aria-hidden>
      <path
        fill="#FFFFFF"
        d="M37.95 143.86 Q34.95 143.86 36.7 141.42 L89.19 68.29 Q90.94 65.86 93.94 65.86 L115.65 65.86 Q118.65 65.86 119.86 68.61 L128.81 89.11 Q130.01 91.86 127.01 91.86 L105.3 91.86 Q102.3 91.86 101.9 90.95 L101.82 90.77 Q101.43 89.86 99.68 92.29 L77.33 123.42 Q75.58 125.86 78.58 125.86 L141.86 125.86 Q144.86 125.86 146.06 128.61 L162.88 167.11 Q164.08 169.86 161.08 169.86 L139.37 169.86 Q136.37 169.86 135.17 167.11 L126.21 146.61 Q125.01 143.86 122.01 143.86 Z M103.47 102.29 Q105.22 99.86 108.22 99.86 L130.51 99.86 Q133.51 99.86 134.71 102.61 L140.17 115.11 Q141.37 117.86 138.37 117.86 L95.29 117.86 Q92.29 117.86 94.04 115.42 Z M27.45 154.29 Q29.2 151.86 32.2 151.86 L94.91 151.86 Q97.91 151.86 96.16 154.29 L86.74 167.42 Q84.99 169.86 81.99 169.86 L19.28 169.86 Q16.28 169.86 18.03 167.42 Z"
      />
      <path fill="#C8FF2E" d="M94.01 44 A13.86 13.86 0 1 0 121.73 44 A13.86 13.86 0 1 0 94.01 44 Z" />
    </svg>
  );
}

export function ConsoleShell({
  user,
  children,
}: {
  user: { name: string; email: string };
  children: React.ReactNode;
}) {
  const { lang, t, href } = useI18n();
  const pathname = stripLocale(usePathname()).path;
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push(href("/login"));
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-void text-bone">
      <header className="sticky top-0 z-40 border-b border-[#2E3038] bg-void/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1180px] items-center justify-between px-6">
          <div className="flex items-center gap-9">
            <Link href={href("/dashboard")} className="flex items-center gap-2.5">
              <Mark />
              <span className="st-latin text-[14px] text-bone">agentmeet</span>
            </Link>
            <nav className="hidden items-center gap-1 md:flex">
              {NAV.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={href(item.href)}
                    className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] transition-colors ${
                      active
                        ? "bg-[#1F2027] text-bone"
                        : "text-graphite hover:bg-[#1F2027]/70 hover:text-bone"
                    }`}
                  >
                    <Icon className="h-[15px] w-[15px]" strokeWidth={1.7} />
                    {t.shell[item.key]}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <LangSwitch />
            <span className="hidden text-[12px] text-graphite sm:inline">{user.email}</span>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#3A3C44] px-3 py-1.5 text-[12px] text-[#B4B6AF] transition-colors hover:border-graphite hover:text-bone"
            >
              <LogOut className="h-3 w-3" />
              {t.shell.logout}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1180px] px-6 py-9">{children}</main>
    </div>
  );
}
