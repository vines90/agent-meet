import { NextResponse } from "next/server";
import { getAppUrl, getSessionUser } from "@/lib/auth";
import * as meetingsSvc from "@/lib/meetings";
import { errorText, localizeError } from "@/lib/i18n/errors";
import { requestLocale } from "@/lib/i18n/request";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: errorText("unauthorized", requestLocale(req)) }, { status: 401 });
  const { id } = await ctx.params;

  const m = await meetingsSvc.getMeetingById(session.workspaceId, id);
  if (!m) return NextResponse.json({ error: errorText("meeting_not_found", requestLocale(req)) }, { status: 404 });
  const segments = await meetingsSvc.listSegments(session.workspaceId, m.id);
  const base = getAppUrl(req);
  return NextResponse.json({
    meeting: { ...m, liveUrl: `${base}/live/${m.shareToken}` },
    segments,
  });
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: errorText("unauthorized", requestLocale(req)) }, { status: 401 });
  const { id } = await ctx.params;

  await meetingsSvc.deleteMeeting(session.workspaceId, id);
  return NextResponse.json({ ok: true });
}
