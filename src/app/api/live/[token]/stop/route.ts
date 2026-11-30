import { NextResponse } from "next/server";
import * as meetingsSvc from "@/lib/meetings";

export async function POST(_req: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const m = await meetingsSvc.getMeetingByToken(token);
  if (!m) return NextResponse.json({ error: "会议链接无效" }, { status: 404 });
  const stopped = await meetingsSvc.stopMeeting(m.workspaceId, m.id);
  return NextResponse.json({ meeting: stopped });
}
