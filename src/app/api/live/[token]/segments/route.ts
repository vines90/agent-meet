import { NextResponse } from "next/server";
import * as meetingsSvc from "@/lib/meetings";
import { errorText, localizeError } from "@/lib/i18n/errors";
import { requestLocale } from "@/lib/i18n/request";

export const maxDuration = 60;

export async function POST(req: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const m = await meetingsSvc.getMeetingByToken(token);
  if (!m) return NextResponse.json({ error: errorText("link_invalid", requestLocale(req)) }, { status: 404 });
  if (m.status === "ended") {
    return NextResponse.json({ error: errorText("meeting_ended_write", requestLocale(req)) }, { status: 409 });
  }

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof Blob)) {
    return NextResponse.json({ error: errorText("missing_audio", requestLocale(req)) }, { status: 400 });
  }

  const seq = Number(form.get("seq") ?? 0);
  const startMs = Number(form.get("startMs") ?? 0);
  const translateEnabled = form.get("translateEnabled") !== "false";
  const targetLang = String(form.get("targetLang") ?? m.targetLang ?? "auto");
  const asyncTranslate = form.get("asyncTranslate") === "true";

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes.byteLength < 100) {
    return NextResponse.json({ segments: [] });
  }

  try {
    const result = await meetingsSvc.processAudioSegment(m.workspaceId, m.id, {
      bytes,
      contentType: file.type || "audio/wav",
      seq,
      startMs,
      translateEnabled,
      targetLang,
      asyncTranslate,
      lang: requestLocale(req),
    });
    return NextResponse.json({ segments: result.segments });
  } catch (err) {
    const msg = localizeError(err, requestLocale(req), "transcribe_failed");
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
