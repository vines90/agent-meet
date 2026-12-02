import { NextResponse } from "next/server";
import { authenticateApiKey } from "@/lib/auth";
import * as meetingsSvc from "@/lib/meetings";
import { localizeError } from "@/lib/i18n/errors";
import { requestLocale } from "@/lib/i18n/request";

export const maxDuration = 120;

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await authenticateApiKey(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  try {
    const minutes = await meetingsSvc.generateMinutes(auth.workspaceId, id, requestLocale(req));
    return NextResponse.json({ meetingId: id, minutes });
  } catch (err) {
    return NextResponse.json({ error: localizeError(err, requestLocale(req), "minutes_failed") }, { status: 400 });
  }
}
