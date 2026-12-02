import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { and, eq, isNull } from "drizzle-orm";
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { apiKeys, getDb, users, workspaces } from "@/db";
import { AppError } from "./i18n/errors";
import { getMessages, type Locale } from "./i18n";

const SESSION_COOKIE = "agentmeet_session";

function jwtSecret() {
  const raw = process.env.APP_SECRET || "agent-meet-dev-secret-change-in-production-32chars";
  return new TextEncoder().encode(raw);
}

export function getAppUrl(req?: Request): string {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, "");
  if (req) {
    const u = new URL(req.url);
    return `${u.protocol}//${u.host}`;
  }
  return "http://localhost:3200";
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hex] = stored.split(":");
  if (!salt || !hex) return false;
  const derived = scryptSync(password, salt, 64);
  const expected = Buffer.from(hex, "hex");
  if (derived.length !== expected.length) return false;
  return timingSafeEqual(derived, expected);
}

export type SessionUser = {
  userId: string;
  workspaceId: string;
  email: string;
  name: string;
};

export async function setSessionCookie(user: SessionUser): Promise<void> {
  const token = await new SignJWT({
    uid: user.userId,
    wid: user.workspaceId,
    email: user.email,
    name: user.name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(jwtSecret());

  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, jwtSecret());
    if (typeof payload.uid !== "string" || typeof payload.wid !== "string") return null;
    return {
      userId: payload.uid,
      workspaceId: payload.wid,
      email: typeof payload.email === "string" ? payload.email : "",
      name: typeof payload.name === "string" ? payload.name : "",
    };
  } catch {
    return null;
  }
}

export function hashApiKey(rawKey: string): string {
  return createHash("sha256").update(rawKey).digest("hex");
}

export function generateApiKey(): { rawKey: string; prefix: string; hash: string } {
  const secret = randomBytes(24).toString("base64url");
  const rawKey = `am_live_${secret}`;
  return {
    rawKey,
    prefix: rawKey.slice(0, 14),
    hash: hashApiKey(rawKey),
  };
}

export function generateShareToken(): string {
  return randomBytes(18).toString("base64url");
}

export async function authenticateApiKey(req: Request): Promise<{ workspaceId: string; keyId: string } | null> {
  const auth = req.headers.get("authorization") ?? "";
  let rawKey = "";
  if (auth.toLowerCase().startsWith("bearer ")) {
    rawKey = auth.slice(7).trim();
  } else {
    const url = new URL(req.url);
    rawKey = (url.searchParams.get("apiKey") ?? req.headers.get("x-api-key") ?? "").trim();
  }
  if (!rawKey.startsWith("am_live_")) return null;

  const db = getDb();
  const hash = hashApiKey(rawKey);
  const [row] = await db
    .select({ id: apiKeys.id, workspaceId: apiKeys.workspaceId })
    .from(apiKeys)
    .where(and(eq(apiKeys.keyHash, hash), isNull(apiKeys.revokedAt)))
    .limit(1);

  if (!row) return null;
  void db
    .update(apiKeys)
    .set({ lastUsedAt: new Date() })
    .where(eq(apiKeys.id, row.id))
    .catch(() => {});

  return { workspaceId: row.workspaceId, keyId: row.id };
}

export async function registerUserWithWorkspace(input: {
  email: string;
  password: string;
  name?: string;
  lang?: Locale;
}): Promise<{ user: SessionUser; defaultApiKey: string }> {
  const db = getDb();
  const email = input.email.trim().toLowerCase();
  const name = input.name?.trim() || email.split("@")[0] || "User";

  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing.length > 0) {
    throw new AppError("email_taken");
  }

  const [createdUser] = await db
    .insert(users)
    .values({
      email,
      name,
      passwordHash: hashPassword(input.password),
    })
    .returning();

  const [ws] = await db
    .insert(workspaces)
    .values({
      name: getMessages(input.lang ?? "zh").meetingDefaults.workspaceName.replace("{name}", name),
      ownerUserId: createdUser!.id,
    })
    .returning();

  const key = generateApiKey();
  await db.insert(apiKeys).values({
    workspaceId: ws!.id,
    name: getMessages(input.lang ?? "zh").meetingDefaults.defaultKey,
    keyPrefix: key.prefix,
    keyHash: key.hash,
  });

  return {
    user: {
      userId: createdUser!.id,
      workspaceId: ws!.id,
      email: createdUser!.email,
      name: createdUser!.name,
    },
    defaultApiKey: key.rawKey,
  };
}
