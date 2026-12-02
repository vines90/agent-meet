import { NextResponse } from "next/server";
import * as meetingsSvc from "@/lib/meetings";
import { errorText, localizeError } from "@/lib/i18n/errors";
import { requestLocale } from "@/lib/i18n/request";

export async function GET(req: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const m = await meetingsSvc.getMeetingByToken(token);
  if (!m) return NextResponse.json({ error: errorText("link_expired", requestLocale(req)) }, { status: 404 });
  const segments = await meetingsSvc.listSegments(m.workspaceId, m.id);
  return NextResponse.json({
    meeting: {
      id: m.id,
      title: m.title,
      status: m.status,
      shareToken: m.shareToken,
      translateEnabled: m.translateEnabled,
      targetLang: m.targetLang,
      speakerAliases: m.speakerAliases,
      durationMs: m.durationMs,
      segmentCount: m.segmentCount,
      minutes: m.minutes,
      startedAt: m.startedAt,
      endedAt: m.endedAt,
    },
    segments,
  });
}

export async function PATCH(req: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const m = await meetingsSvc.getMeetingByToken(token);
  if (!m) return NextResponse.json({ error: errorText("link_invalid", requestLocale(req)) }, { status: 404 });
  const body = (await req.json().catch(() => ({}))) as {
    title?: string;
    translateEnabled?: boolean;
    targetLang?: string;
  };
  const updated = await meetingsSvc.updateMeeting(m.workspaceId, m.id, { ...body, lang: requestLocale(req) });
  return NextResponse.json({ meeting: updated });
}
