import { NextResponse } from "next/server";
import { authenticateApiKey } from "@/lib/auth";
import * as meetingsSvc from "@/lib/meetings";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await authenticateApiKey(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  const m = await meetingsSvc.stopMeeting(auth.workspaceId, id);
  if (!m) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ meeting: m });
}
