import { NextResponse } from "next/server";
import { registerUserWithWorkspace, setSessionCookie } from "@/lib/auth";
import { errorText, localizeError } from "@/lib/i18n/errors";
import { requestLocale } from "@/lib/i18n/request";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    email?: string;
    password?: string;
    name?: string;
  };
  const email = (body.email ?? "").trim().toLowerCase();
  const password = body.password ?? "";
  const name = (body.name ?? "").trim();

  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: errorText("invalid_email", requestLocale(req)) }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json({ error: errorText("password_short", requestLocale(req)) }, { status: 400 });
  }

  try {
    const { user, defaultApiKey } = await registerUserWithWorkspace({
      email,
      password,
      name: name || email.split("@")[0]!,
      lang: requestLocale(req),
    });
    await setSessionCookie(user);
    return NextResponse.json({
      user: { id: user.userId, email: user.email, name: user.name },
      workspace: { id: user.workspaceId },
      initialApiKey: defaultApiKey,
    });
  } catch (err) {
    const msg = localizeError(err, requestLocale(req), "register_failed");
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
