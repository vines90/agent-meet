import { NextResponse } from "next/server";
import { authenticateApiKey, getAppUrl } from "@/lib/auth";
import * as meetingsSvc from "@/lib/meetings";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await authenticateApiKey(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  const m = await meetingsSvc.getMeetingById(auth.workspaceId, id);
  if (!m) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const segments = await meetingsSvc.listSegments(auth.workspaceId, m.id);
  const base = getAppUrl(req);
  return NextResponse.json({
    meeting: { ...m, liveUrl: `${base}/live/${m.shareToken}` },
    segments,
  });
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await authenticateApiKey(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  await meetingsSvc.deleteMeeting(auth.workspaceId, id);
  return NextResponse.json({ ok: true });
}
