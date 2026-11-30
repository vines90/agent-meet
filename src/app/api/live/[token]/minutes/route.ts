import { NextResponse } from "next/server";
import * as meetingsSvc from "@/lib/meetings";

export const maxDuration = 120;

export async function POST(_req: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const m = await meetingsSvc.getMeetingByToken(token);
  if (!m) return NextResponse.json({ error: "会议链接无效" }, { status: 404 });
  try {
    const minutes = await meetingsSvc.generateMinutes(m.workspaceId, m.id);
    return NextResponse.json({ minutes });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "纪要生成失败" }, { status: 500 });
  }
}
