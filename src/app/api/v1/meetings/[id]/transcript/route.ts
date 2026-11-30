import { NextResponse } from "next/server";
import { authenticateApiKey } from "@/lib/auth";
import * as meetingsSvc from "@/lib/meetings";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await authenticateApiKey(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  const m = await meetingsSvc.getMeetingById(auth.workspaceId, id);
  if (!m) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const url = new URL(req.url);
  const sinceRaw = url.searchParams.get("sinceSeq");
  const sinceSeq = sinceRaw != null ? Number(sinceRaw) : undefined;
  const segments = await meetingsSvc.listSegments(auth.workspaceId, m.id, Number.isFinite(sinceSeq) ? sinceSeq : undefined);
  return NextResponse.json({
    meetingId: m.id,
    status: m.status,
    durationMs: m.durationMs,
    segments,
  });
}
