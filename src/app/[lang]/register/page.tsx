"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useI18n } from "@/lib/i18n/client";
import { LangSwitch } from "@/components/lang-switch";

function Mark({ size = 26 }: { size?: number }) {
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

export default function RegisterPage() {
  const router = useRouter();
  const { lang, t, href } = useI18n();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-locale": lang },
        body: JSON.stringify({ name, email, password }),
      });
      const data = (await res.json()) as { error?: string; initialApiKey?: string };
      if (!res.ok) throw new Error(data.error ?? t.auth.registerFailed);
      if (data.initialApiKey) {
        sessionStorage.setItem("agentmeet_initial_key", data.initialApiKey);
      }
      router.push(href("/keys"));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.auth.registerFailed);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-void px-5">
      <div className="w-full max-w-[400px]">
        <div className="mb-9 flex items-center justify-between">
          <Link href={href("/")} className="flex items-center gap-2.5">
            <Mark />
            <span className="st-latin text-[15px] text-bone">agentmeet</span>
          </Link>
          <LangSwitch />
        </div>

        <h1 className="st-display text-[34px] leading-tight text-bone">{t.auth.registerTitle}</h1>
        <p className="mt-2 text-[13px] text-graphite">
          {t.auth.registerSub}
        </p>

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <div>
            <label className="st-label mb-2 block text-graphite">{t.auth.name}</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.auth.namePlaceholder}
              className="w-full rounded-lg border border-[#3A3C44] bg-[#1F2027] px-3.5 py-3 text-[14px] text-bone outline-none transition-colors placeholder:text-graphite/60 focus:border-lime"
            />
          </div>
          <div>
            <label className="st-label mb-2 block text-graphite">{t.auth.email}</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-[#3A3C44] bg-[#1F2027] px-3.5 py-3 text-[14px] text-bone outline-none transition-colors placeholder:text-graphite/60 focus:border-lime"
            />
          </div>
          <div>
            <label className="st-label mb-2 block text-graphite">{t.auth.passwordMin}</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg border border-[#3A3C44] bg-[#1F2027] px-3.5 py-3 text-[14px] text-bone outline-none transition-colors placeholder:text-graphite/60 focus:border-lime"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-red-900/60 bg-red-950/40 px-3 py-2 text-[12.5px] text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-lime py-3.5 text-[14px] font-semibold text-void transition-opacity hover:opacity-88 disabled:opacity-45"
          >
            {loading ? t.auth.registerLoading : t.auth.registerBtn}
          </button>
        </form>

        <p className="mt-7 text-center text-[12.5px] text-graphite">
          {t.auth.hasAccount}{" "}
          <Link href={href("/login")} className="font-medium text-lime hover:underline">
            {t.auth.directLogin}
          </Link>
        </p>

        <div className="mt-10 flex items-center justify-between border-t border-[#2E3038] pt-5">
          <span className="st-label text-graphite">{t.common.steplan}</span>
          <a
            href="https://steplan.ai"
            className="text-[11px] text-graphite transition-colors hover:text-lime"
            style={{ fontFamily: "var(--st-font-mono)" }}
          >
            steplan.ai
          </a>
        </div>
      </div>
    </div>
  );
}
