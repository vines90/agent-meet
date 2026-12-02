/**
 * MCP Apps 录音卡片的 HTML 外壳（内联 CSS，JS 在服务端从 public/mcp-app 读取后内联）
 *
 * 采用全内联方式，确保宿主沙箱使用严格 CSP（禁止外部脚本）时仍能渲染。
 */
export const RECORDER_APP_HTML = `<!DOCTYPE html>
<html lang="__LANG_ATTR__">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>__TITLE__</title>
<style>
  :root {
    --bg: #ffffff;
    --fg: #0f172a;
    --muted: #64748b;
    --line: #e2e8f0;
    --soft: #f8fafc;
    --accent: #0f766e;
    --accent-fg: #ffffff;
    --tr: #0f766e;
  }
  [data-theme="dark"] {
    --bg: #0b1220;
    --fg: #e2e8f0;
    --muted: #94a3b8;
    --line: #1e293b;
    --soft: #111c2e;
    --accent: #14b8a6;
    --accent-fg: #04211f;
    --tr: #5eead4;
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: transparent; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC",
      "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
    color: var(--fg);
    -webkit-font-smoothing: antialiased;
    padding: 2px;
  }
  .card {
    background: var(--bg);
    border: 1px solid var(--line);
    border-radius: 14px;
    padding: 14px 15px;
    max-width: 100%;
  }
  .hd { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
  .hd-l { display: flex; align-items: flex-start; gap: 9px; min-width: 0; }
  .dot { width: 8px; height: 8px; border-radius: 50%; margin-top: 6px; flex: 0 0 auto; }
  .titles { min-width: 0; }
  h1 {
    font-size: 14.5px; font-weight: 650; margin: 0; line-height: 1.35;
    letter-spacing: -0.01em; word-break: break-word;
  }
  .meta { margin-top: 3px; font-size: 11.5px; color: var(--muted); display: flex; flex-wrap: wrap; gap: 5px; }
  .sep { opacity: .45; }
  .pill {
    flex: 0 0 auto; font-size: 10.5px; font-weight: 600; padding: 2px 8px;
    border-radius: 999px; background: color-mix(in srgb, var(--accent) 14%, transparent);
    color: var(--accent);
  }
  .actions { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
  .btn {
    font: inherit; font-size: 12px; font-weight: 550; cursor: pointer;
    padding: 6px 11px; border-radius: 8px; border: 1px solid var(--line);
    background: var(--bg); color: var(--fg); transition: .12s;
    display: inline-flex; align-items: center; gap: 5px;
  }
  .btn:hover:not(:disabled) { background: var(--soft); }
  .btn:disabled { opacity: .45; cursor: not-allowed; }
  .btn.primary { background: var(--accent); border-color: var(--accent); color: var(--accent-fg); }
  .btn.primary:hover:not(:disabled) { filter: brightness(1.08); }
  .ico { font-size: 12px; line-height: 1; }
  .segs { margin-top: 12px; border-top: 1px solid var(--line); padding-top: 10px; }
  .seg { padding: 7px 0; border-bottom: 1px dashed var(--line); }
  .seg:last-child { border-bottom: none; padding-bottom: 2px; }
  .seg-head { display: flex; align-items: center; gap: 6px; margin-bottom: 4px; }
  .spk {
    font-size: 10.5px; font-weight: 600; padding: 1.5px 7px; border-radius: 5px;
  }
  .ts { font-size: 10.5px; color: var(--muted); font-variant-numeric: tabular-nums; }
  .src { margin: 0; font-size: 12.5px; line-height: 1.55; word-break: break-word; }
  .tr { margin: 3px 0 0; font-size: 12.5px; line-height: 1.55; color: var(--tr); word-break: break-word; }
  .minutes {
    margin-top: 11px; background: var(--soft); border: 1px solid var(--line);
    border-radius: 9px; padding: 10px 11px;
  }
  .mh { font-size: 10.5px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--muted); }
  .minutes p { margin: 5px 0 0; font-size: 12.5px; line-height: 1.6; }
  .ft { margin-top: 9px; font-size: 11px; color: var(--muted); min-height: 15px; }
  .ft.warn { color: #d97706; }
  .empty, .empty-sm { text-align: center; color: var(--muted); font-size: 12.5px; line-height: 1.7; }
  .empty { padding: 26px 14px; }
  .empty-sm { padding: 14px 6px; }
</style>
</head>
<body>
<div id="app"><div class="empty">__LOADING__</div></div>
<script>window.__AM_LANG__ = "__LANG__";</script>
<script>__VIEW_JS__</script>
</body>
</html>`;

const VIEW_TEXT = {
  zh: { htmlLang: "zh-CN", title: "AgentMeet 录音卡片", loading: "正在加载…" },
  en: { htmlLang: "en", title: "AgentMeet recorder card", loading: "Loading…" },
} as const;

/** 按语言填充 HTML 外壳并内联视图脚本 */
export function renderRecorderHtml(shell: string, js: string, lang: "zh" | "en"): string {
  const t = VIEW_TEXT[lang];
  return shell
    .replace("__LANG_ATTR__", t.htmlLang)
    .replace("__TITLE__", t.title)
    .replace("__LOADING__", t.loading)
    .replace("__LANG__", lang)
    .replace("__VIEW_JS__", () => js);
}
