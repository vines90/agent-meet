import type { MetadataRoute } from "next";
import { LOCALES, SITE_URL, localePath } from "@/lib/i18n/config";

const PAGES: { path: string; changeFrequency: "weekly" | "monthly"; priority: number }[] = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/docs", changeFrequency: "weekly", priority: 0.8 },
  { path: "/register", changeFrequency: "monthly", priority: 0.7 },
  { path: "/login", changeFrequency: "monthly", priority: 0.4 },
];

/** 每个页面输出 zh / en 两条，并互相声明 hreflang 备选 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return PAGES.flatMap(({ path, changeFrequency, priority }) =>
    LOCALES.map((lang) => ({
      url: `${SITE_URL}${localePath(lang, path)}`,
      lastModified: now,
      changeFrequency,
      priority,
      alternates: {
        languages: {
          "zh-CN": `${SITE_URL}${localePath("zh", path)}`,
          en: `${SITE_URL}${localePath("en", path)}`,
        },
      },
    })),
  );
}
