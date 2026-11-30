import { NextResponse } from "next/server";
import * as meetingsSvc from "@/lib/meetings";

export async function PATCH(req: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const m = await meetingsSvc.getMeetingByToken(token);
  if (!m) return NextResponse.json({ error: "会议链接无效" }, { status: 404 });

  const body = (await req.json().catch(() => ({}))) as { from?: string; to?: string };
  if (!body.from || !body.to) {
    return NextResponse.json({ error: "缺少 from 或 to 参数" }, { status: 400 });
  }
  try {
    const result = await meetingsSvc.renameSpeaker(m.workspaceId, m.id, body.from, body.to);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "改名失败" }, { status: 400 });
  }
}
