import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getDb, webhooks } from "@/db";
import { getSessionUser } from "@/lib/auth";
import { errorText, localizeError } from "@/lib/i18n/errors";
import { requestLocale } from "@/lib/i18n/request";

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: errorText("unauthorized", requestLocale(req)) }, { status: 401 });
  const { id } = await ctx.params;
  const db = getDb();

  await db
    .delete(webhooks)
    .where(and(eq(webhooks.id, id), eq(webhooks.workspaceId, session.workspaceId)));

  return NextResponse.json({ ok: true });
}
