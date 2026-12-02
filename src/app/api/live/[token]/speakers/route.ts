import { NextResponse } from "next/server";
import * as meetingsSvc from "@/lib/meetings";
import { errorText, localizeError } from "@/lib/i18n/errors";
import { requestLocale } from "@/lib/i18n/request";

export async function PATCH(req: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const m = await meetingsSvc.getMeetingByToken(token);
  if (!m) return NextResponse.json({ error: errorText("link_invalid", requestLocale(req)) }, { status: 404 });

  const body = (await req.json().catch(() => ({}))) as { from?: string; to?: string };
  if (!body.from || !body.to) {
    return NextResponse.json({ error: errorText("speaker_params", requestLocale(req)) }, { status: 400 });
  }
  try {
    const result = await meetingsSvc.renameSpeaker(m.workspaceId, m.id, body.from, body.to);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ error: localizeError(err, requestLocale(req), "rename_failed") }, { status: 400 });
  }
}
