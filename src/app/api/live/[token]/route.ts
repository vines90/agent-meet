import { NextResponse } from "next/server";
import * as meetingsSvc from "@/lib/meetings";

export async function GET(_req: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const m = await meetingsSvc.getMeetingByToken(token);
  if (!m) return NextResponse.json({ error: "会议链接无效或已过期" }, { status: 404 });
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
  if (!m) return NextResponse.json({ error: "会议链接无效" }, { status: 404 });
  const body = (await req.json().catch(() => ({}))) as {
    title?: string;
    translateEnabled?: boolean;
    targetLang?: string;
  };
  const updated = await meetingsSvc.updateMeeting(m.workspaceId, m.id, body);
  return NextResponse.json({ meeting: updated });
}
