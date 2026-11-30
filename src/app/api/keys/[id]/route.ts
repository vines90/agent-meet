import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { apiKeys, getDb } from "@/db";
import { getSessionUser } from "@/lib/auth";

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "未登录" }, { status: 401 });
  const { id } = await ctx.params;
  const db = getDb();

  await db
    .update(apiKeys)
    .set({ revokedAt: new Date() })
    .where(and(eq(apiKeys.id, id), eq(apiKeys.workspaceId, session.workspaceId)));

  return NextResponse.json({ ok: true });
}
