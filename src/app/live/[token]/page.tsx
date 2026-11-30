import Link from "next/link";
import { notFound } from "next/navigation";
import { Radio } from "lucide-react";
import * as meetingsSvc from "@/lib/meetings";
import { LiveRecorder } from "@/components/live-recorder";

export const dynamic = "force-dynamic";

export default async function LiveMeetingPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const m = await meetingsSvc.getMeetingByToken(token);
  if (!m) notFound();
  const segments = await meetingsSvc.listSegments(m.workspaceId, m.id);

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-13 max-w-4xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2 font-semibold text-slate-900">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-teal-700 text-white">
              <Radio className="h-3.5 w-3.5" />
            </span>
            <span className="text-sm">AgentMeet Live</span>
          </Link>
          <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-800">
            免登录实时录音页
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6">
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
    </div>
  );
}
