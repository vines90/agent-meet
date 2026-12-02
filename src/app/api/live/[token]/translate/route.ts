import { NextResponse } from "next/server";
import * as meetingsSvc from "@/lib/meetings";
import { errorText, localizeError } from "@/lib/i18n/errors";
import { requestLocale } from "@/lib/i18n/request";

export const maxDuration = 60;

export async function POST(req: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const m = await meetingsSvc.getMeetingByToken(token);
  if (!m) return NextResponse.json({ error: errorText("link_invalid", requestLocale(req)) }, { status: 404 });

  const body = (await req.json().catch(() => ({}))) as { targetLang?: string; seqs?: number[] };
  const targetLang = body.targetLang ?? m.targetLang ?? "auto";

  try {
    if (Array.isArray(body.seqs) && body.seqs.length > 0) {
      const res = await meetingsSvc.translateSegmentsBySeq(m.workspaceId, m.id, body.seqs, targetLang, requestLocale(req));
      return NextResponse.json({ segments: res.segments });
    }
    const res = await meetingsSvc.retranslateMeeting(m.workspaceId, m.id, targetLang, requestLocale(req));
    return NextResponse.json({ segments: res.segments });
  } catch (err) {
    return NextResponse.json({ error: localizeError(err, requestLocale(req), "translate_failed") }, { status: 500 });
  }
}
