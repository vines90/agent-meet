import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { ConsoleShell } from "@/components/console-shell";

export const dynamic = "force-dynamic";

export default async function ConsoleLayout({ children }: { children: React.ReactNode }) {
  const session = await getSessionUser();
  if (!session) redirect("/login");

  return (
    <ConsoleShell user={{ name: session.name, email: session.email }}>
      {children}
    </ConsoleShell>
  );
}
