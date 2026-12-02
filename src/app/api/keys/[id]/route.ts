import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { apiKeys, getDb } from "@/db";
import { getSessionUser } from "@/lib/auth";
import { errorText, localizeError } from "@/lib/i18n/errors";
import { requestLocale } from "@/lib/i18n/request";

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: errorText("unauthorized", requestLocale(req)) }, { status: 401 });
  const { id } = await ctx.params;
  const db = getDb();

  await db
    .update(apiKeys)
    .set({ revokedAt: new Date() })
    .where(and(eq(apiKeys.id, id), eq(apiKeys.workspaceId, session.workspaceId)));

  return NextResponse.json({ ok: true });
}
