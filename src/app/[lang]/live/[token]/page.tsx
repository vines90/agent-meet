import Link from "next/link";
import { notFound } from "next/navigation";
import * as meetingsSvc from "@/lib/meetings";
import { getI18n } from "@/lib/i18n/server";
import { LangSwitch } from "@/components/lang-switch";
import { LiveRecorder } from "@/components/live-recorder";

export const dynamic = "force-dynamic";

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

export default async function LiveMeetingPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const { t, href } = await getI18n();
  const m = await meetingsSvc.getMeetingByToken(token);
  if (!m) notFound();
  const segments = await meetingsSvc.listSegments(m.workspaceId, m.id);

  return (
    <div className="min-h-screen bg-void text-bone">
      <header className="border-b border-[#2E3038]">
        <div className="mx-auto flex h-16 max-w-[900px] items-center justify-between px-6">
          <Link href={href("/")} className="flex items-center gap-2.5">
            <Mark />
            <span className="st-latin text-[14px] text-bone">agentmeet</span>
          </Link>
          <div className="flex items-center gap-3">
          <LangSwitch />
          <span
            className="rounded-full border border-lime/40 px-2.5 py-1 text-[10.5px] tracking-[0.1em] text-lime"
            style={{ fontFamily: "var(--st-font-mono)" }}
          >
            {t.live.badge}
          </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[900px] px-6 py-8">
        <LiveRecorder
          initialMeeting={{
            id: m.id,
            title: m.title,
            status: m.status,
            shareToken: m.shareToken,
            translateEnabled: m.translateEnabled,
            targetLang: m.targetLang,
            durationMs: m.durationMs,
            segmentCount: m.segmentCount,
            minutes: m.minutes,
          }}
          initialSegments={segments.map((s) => ({
            id: s.id,
            seq: s.seq,
            startMs: s.startMs,
            endMs: s.endMs,
            speaker: s.speaker,
            text: s.text,
            translation: s.translation,
          }))}
        />
      </main>

      <footer className="mx-auto flex max-w-[900px] items-center justify-between border-t border-[#2E3038] px-6 py-5">
        <span className="st-label text-graphite">{t.common.steplan}</span>
        <a
          href="https://steplan.ai"
          className="text-[11px] text-graphite transition-colors hover:text-lime"
          style={{ fontFamily: "var(--st-font-mono)" }}
        >
          steplan.ai
        </a>
      </footer>
    </div>
  );
}
