import { NextResponse } from "next/server";
import { registerUserWithWorkspace, setSessionCookie } from "@/lib/auth";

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
    return NextResponse.json({ error: "请输入有效的邮箱地址" }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json({ error: "密码至少需要 6 位字符" }, { status: 400 });
  }

  try {
    const { user, defaultApiKey } = await registerUserWithWorkspace({
      email,
      password,
      name: name || email.split("@")[0]!,
    });
    await setSessionCookie(user);
    return NextResponse.json({
      user: { id: user.userId, email: user.email, name: user.name },
      workspace: { id: user.workspaceId },
      initialApiKey: defaultApiKey,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "注册失败";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
