import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { getDb, webhooks, type WebhookEvent } from "@/db";
import { getSessionUser } from "@/lib/auth";
import { errorText, localizeError } from "@/lib/i18n/errors";
import { requestLocale } from "@/lib/i18n/request";

export async function GET(req: Request) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: errorText("unauthorized", requestLocale(req)) }, { status: 401 });
  const db = getDb();

  const list = await db
    .select()
    .from(webhooks)
    .where(eq(webhooks.workspaceId, session.workspaceId))
    .orderBy(desc(webhooks.createdAt));

  return NextResponse.json({ webhooks: list });
}

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: errorText("unauthorized", requestLocale(req)) }, { status: 401 });
  const db = getDb();

  const body = (await req.json().catch(() => ({}))) as { url?: string; events?: string[] };
  const url = (body.url ?? "").trim();
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    return NextResponse.json({ error: errorText("invalid_webhook_url", requestLocale(req)) }, { status: 400 });
  }
  const validEvents: WebhookEvent[] = ["segment.created", "meeting.ended", "minutes.ready"];
  const requested = Array.isArray(body.events)
    ? body.events.filter((e): e is WebhookEvent => validEvents.includes(e as WebhookEvent))
    : [];
  const events: WebhookEvent[] = requested.length > 0 ? requested : validEvents;
  const secret = `whsec_${randomBytes(18).toString("base64url")}`;

  const [created] = await db
    .insert(webhooks)
    .values({
      workspaceId: session.workspaceId,
      url,
      secret,
      events,
    })
    .returning();

  return NextResponse.json({ webhook: created }, { status: 201 });
}
