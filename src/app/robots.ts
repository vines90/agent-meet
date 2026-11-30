import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/dashboard", "/keys", "/webhooks", "/meetings/", "/live/"],
      },
    ],
    sitemap: "https://agent-meeting.steplan.ai/sitemap.xml",
    host: "https://agent-meeting.steplan.ai",
  };
}
