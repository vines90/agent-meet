import { NextResponse } from "next/server";
import * as meetingsSvc from "@/lib/meetings";
import { errorText, localizeError } from "@/lib/i18n/errors";
import { requestLocale } from "@/lib/i18n/request";

export const maxDuration = 120;

export async function POST(req: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const m = await meetingsSvc.getMeetingByToken(token);
  if (!m) return NextResponse.json({ error: errorText("link_invalid", requestLocale(req)) }, { status: 404 });
  try {
    const minutes = await meetingsSvc.generateMinutes(m.workspaceId, m.id, requestLocale(req));
    return NextResponse.json({ minutes });
  } catch (err) {
    return NextResponse.json({ error: localizeError(err, requestLocale(req), "minutes_failed") }, { status: 500 });
  }
}
