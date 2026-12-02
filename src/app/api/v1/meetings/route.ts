import { NextResponse } from "next/server";
import { authenticateApiKey, getAppUrl } from "@/lib/auth";
import * as meetingsSvc from "@/lib/meetings";
import { requestLocale } from "@/lib/i18n/request";

export async function GET(req: Request) {
  const auth = await authenticateApiKey(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(req.url);
  const limit = Math.min(50, Math.max(1, Number(url.searchParams.get("limit")) || 20));
  const list = await meetingsSvc.listMeetings(auth.workspaceId, limit);
  const base = getAppUrl(req);
  return NextResponse.json({
    meetings: list.map((m) => ({
      ...m,
      liveUrl: `${base}/live/${m.shareToken}`,
    })),
  });
}

export async function POST(req: Request) {
  const auth = await authenticateApiKey(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => ({}))) as {
    title?: string;
    translateEnabled?: boolean;
    targetLang?: string;
    metadata?: Record<string, unknown>;
  };

  const m = await meetingsSvc.createMeeting(auth.workspaceId, { ...body, lang: requestLocale(req) });
  const base = getAppUrl(req);
  return NextResponse.json(
    {
      meeting: {
        ...m,
        liveUrl: `${base}/live/${m.shareToken}`,
      },
    },
    { status: 201 },
  );
}
