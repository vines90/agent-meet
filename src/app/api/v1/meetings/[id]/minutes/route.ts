import { NextResponse } from "next/server";
import { authenticateApiKey } from "@/lib/auth";
import * as meetingsSvc from "@/lib/meetings";

export const maxDuration = 120;

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await authenticateApiKey(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  try {
    const minutes = await meetingsSvc.generateMinutes(auth.workspaceId, id);
    return NextResponse.json({ meetingId: id, minutes });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "生成失败" }, { status: 400 });
  }
}
