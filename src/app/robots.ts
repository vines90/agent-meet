import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          ...["", "/en"].flatMap((p) => [`${p}/dashboard`, `${p}/keys`, `${p}/webhooks`, `${p}/meetings/`, `${p}/live/`]),
        ],
      },
    ],
    sitemap: "https://agent-meeting.steplan.ai/sitemap.xml",
    host: "https://agent-meeting.steplan.ai",
  };
}
