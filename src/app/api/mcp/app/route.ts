import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { RECORDER_APP_HTML } from "@/lib/mcp-app-view";

export const runtime = "nodejs";

let cached: string | null = null;

async function buildHtml(): Promise<string> {
  if (cached) return cached;
  const jsPath = path.join(process.cwd(), "public", "mcp-app", "recorder-view.js");
  const js = await readFile(jsPath, "utf8");
  // 内联脚本：避免宿主沙箱严格 CSP 阻断外部资源
  cached = RECORDER_APP_HTML.replace("__VIEW_JS__", () => js);
  return cached;
}

export async function GET() {
  try {
    const html = await buildHtml();
    return new NextResponse(html, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=300, s-maxage=300",
      },
    });
  } catch (err) {
    return new NextResponse(
      `<!DOCTYPE html><html><body>卡片资源加载失败：${err instanceof Error ? err.message : "unknown"}</body></html>`,
      { status: 500, headers: { "Content-Type": "text/html; charset=utf-8" } },
    );
  }
}
