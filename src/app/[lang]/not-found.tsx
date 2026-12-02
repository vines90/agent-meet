import Link from "next/link";
import { getI18n } from "@/lib/i18n/server";

export default async function NotFound() {
  const { t, href } = await getI18n();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-void px-6 text-center">
      <p className="st-label text-graphite">404</p>
      <h1 className="st-display mt-4 text-[34px] text-bone">{t.notFound.title}</h1>
      <p className="mt-3 max-w-[26em] text-[13.5px] leading-[1.8] text-graphite">{t.notFound.body}</p>
      <Link
        href={href("/")}
        className="mt-8 inline-flex rounded-full bg-lime px-5 py-2.5 text-[13px] font-semibold text-void hover:opacity-88"
      >
        {t.notFound.home}
      </Link>
    </div>
  );
}
