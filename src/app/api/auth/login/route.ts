import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, users, workspaces } from "@/db";
import { setSessionCookie, verifyPassword } from "@/lib/auth";
import { errorText, localizeError } from "@/lib/i18n/errors";
import { requestLocale } from "@/lib/i18n/request";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { email?: string; password?: string };
  const email = (body.email ?? "").trim().toLowerCase();
  const password = body.password ?? "";
  const db = getDb();

  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return NextResponse.json({ error: errorText("bad_credentials", requestLocale(req)) }, { status: 401 });
  }

  const [ws] = await db.select().from(workspaces).where(eq(workspaces.ownerUserId, user.id)).limit(1);
  if (!ws) return NextResponse.json({ error: errorText("no_workspace", requestLocale(req)) }, { status: 500 });

  await setSessionCookie({
    userId: user.id,
    workspaceId: ws.id,
    email: user.email,
    name: user.name,
  });

  return NextResponse.json({
    user: { id: user.id, email: user.email, name: user.name },
    workspace: { id: ws.id, name: ws.name },
  });
}
