import { NextResponse } from "next/server";
import { getAppUrl, getSessionUser } from "@/lib/auth";
import * as meetingsSvc from "@/lib/meetings";

export async function GET(req: Request) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "未登录" }, { status: 401 });

  const list = await meetingsSvc.listMeetings(session.workspaceId, 50);
  const base = getAppUrl(req);
  return NextResponse.json({
    meetings: list.map((m) => ({
      ...m,
      liveUrl: `${base}/live/${m.shareToken}`,
    })),
  });
}

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "未登录" }, { status: 401 });

  const body = (await req.json().catch(() => ({}))) as {
    title?: string;
    translateEnabled?: boolean;
    targetLang?: string;
  };
  const m = await meetingsSvc.createMeeting(session.workspaceId, body);
  const base = getAppUrl(req);
  return NextResponse.json({ meeting: { ...m, liveUrl: `${base}/live/${m.shareToken}` } }, { status: 201 });
}
