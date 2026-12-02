import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { RECORDER_APP_HTML, renderRecorderHtml } from "@/lib/mcp-app-view";
import { errorText } from "@/lib/i18n/errors";
import { requestLocale } from "@/lib/i18n/request";

export const runtime = "nodejs";

let cachedJs: string | null = null;

async function buildHtml(lang: "zh" | "en"): Promise<string> {
  if (!cachedJs) {
    const jsPath = path.join(process.cwd(), "public", "mcp-app", "recorder-view.js");
    cachedJs = await readFile(jsPath, "utf8");
  }
  // 内联脚本：避免宿主沙箱严格 CSP 阻断外部资源
  return renderRecorderHtml(RECORDER_APP_HTML, cachedJs, lang);
}

export async function GET(req: Request) {
  const lang = requestLocale(req);
  try {
    const html = await buildHtml(lang);
    return new NextResponse(html, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=300, s-maxage=300",
        Vary: "Accept-Language, Cookie, x-locale",
      },
    });
  } catch (err) {
    return new NextResponse(
      `<!DOCTYPE html><html><body>${errorText("card_load_failed", lang)}: ${err instanceof Error ? err.message : "unknown"}</body></html>`,
      { status: 500, headers: { "Content-Type": "text/html; charset=utf-8" } },
    );
  }
}
