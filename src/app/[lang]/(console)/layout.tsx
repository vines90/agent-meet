import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getLang } from "@/lib/i18n/server";
import { localePath } from "@/lib/i18n/config";
import { ConsoleShell } from "@/components/console-shell";

export const dynamic = "force-dynamic";

export default async function ConsoleLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  const session = await getSessionUser();
  if (!session) redirect(localePath(lang, "/login"));

  return (
    <ConsoleShell user={{ name: session.name, email: session.email }}>
      {children}
    </ConsoleShell>
  );
}
