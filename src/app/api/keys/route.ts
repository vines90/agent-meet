import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { apiKeys, getDb } from "@/db";
import { generateApiKey, getSessionUser } from "@/lib/auth";
import { errorText, localizeError } from "@/lib/i18n/errors";
import { requestLocale } from "@/lib/i18n/request";

export async function GET(req: Request) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: errorText("unauthorized", requestLocale(req)) }, { status: 401 });
  const db = getDb();

  const keys = await db
    .select({
      id: apiKeys.id,
      name: apiKeys.name,
      keyPrefix: apiKeys.keyPrefix,
      lastUsedAt: apiKeys.lastUsedAt,
      revokedAt: apiKeys.revokedAt,
      createdAt: apiKeys.createdAt,
    })
    .from(apiKeys)
    .where(eq(apiKeys.workspaceId, session.workspaceId))
    .orderBy(desc(apiKeys.createdAt));

  return NextResponse.json({ keys });
}

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: errorText("unauthorized", requestLocale(req)) }, { status: 401 });
  const db = getDb();

  const body = (await req.json().catch(() => ({}))) as { name?: string };
  const name = (body.name ?? "").trim() || "API Key";
  const gen = generateApiKey();

  const [created] = await db
    .insert(apiKeys)
    .values({
      workspaceId: session.workspaceId,
      name,
      keyPrefix: gen.prefix,
      keyHash: gen.hash,
    })
    .returning({
      id: apiKeys.id,
      name: apiKeys.name,
      keyPrefix: apiKeys.keyPrefix,
      createdAt: apiKeys.createdAt,
    });

  return NextResponse.json({ key: created, rawKey: gen.rawKey }, { status: 201 });
}
