import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import * as meetingsSvc from "@/lib/meetings";
import { getI18n } from "@/lib/i18n/server";
import { LiveRecorder } from "@/components/live-recorder";

export const dynamic = "force-dynamic";

export default async function MeetingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { t, href } = await getI18n();
  const session = await getSessionUser();
  if (!session) redirect(href("/login"));
  const { id } = await params;

  const m = await meetingsSvc.getMeetingById(session.workspaceId, id);
  if (!m) notFound();
  const segments = await meetingsSvc.listSegments(session.workspaceId, m.id);

  return (
    <div className="space-y-5">
      <Link
        href={href("/dashboard")}
        className="inline-flex items-center gap-1.5 text-[12px] text-graphite transition-colors hover:text-bone"
      >
        <ArrowLeft className="h-3 w-3" />
        {t.meetingDetail.back}
      </Link>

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
    </div>
  );
}
