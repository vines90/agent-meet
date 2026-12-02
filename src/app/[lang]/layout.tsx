import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "../globals.css";
import { getI18n } from "@/lib/i18n/server";
import { I18nProvider } from "@/lib/i18n/client";
import { HTML_LANG, LOCALES, OG_LOCALE, SITE_URL, localePath } from "@/lib/i18n/config";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getI18n();
  const m = t.meta;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: m.siteTitle, template: m.titleTemplate },
    description: m.description,
    keywords: m.keywords,
    alternates: {
      canonical: localePath(lang, "/"),
      languages: {
        "zh-CN": "/",
        en: "/en",
        "x-default": "/",
      },
    },
    openGraph: {
      type: "website",
      locale: OG_LOCALE[lang],
      alternateLocale: [OG_LOCALE[lang === "zh" ? "en" : "zh"]],
      url: `${SITE_URL}${localePath(lang, "/")}`,
      siteName: "AgentMeet",
      title: m.siteTitle,
      description: m.ogDescription,
    },
    twitter: {
      card: "summary_large_image",
      title: m.twitterTitle,
      description: m.twitterDescription,
    },
    robots: { index: true, follow: true },
    icons: {
      icon: [{ url: "/brand/logo/steplan-favicon.svg", type: "image/svg+xml" }],
      shortcut: ["/brand/logo/steplan-favicon.svg"],
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { lang } = await getI18n();
  return (
    <html lang={HTML_LANG[lang]}>
      <body className="min-h-screen bg-void text-bone antialiased">
        <I18nProvider lang={lang}>{children}</I18nProvider>
        <Analytics />
      </body>
    </html>
  );
}
