/**
 * MCP Apps 录音卡片视图（在宿主沙箱 iframe 中运行）
 *
 * 与 ext-apps SDK 的 App 桥接协议保持一致的最小实现，不依赖打包工具：
 * - 发送 ui/initialize → 接收 initialize 结果
 * - 接收 ui/notifications/tool-result 获取会议数据
 * - 通过 tools/call 调 meeting_get_transcript 拉实时逐字稿
 * - 通过 ui/open-link 打开录音页 / ui/message 让 Agent 继续对话
 */
(function () {
  "use strict";

  const PROTOCOL_VERSION = "2026-01-26";
  const nextId = (() => {
    let n = 0;
    return () => ++n;
  })();

  /** @type {Map<number, {resolve: Function, reject: Function}>} */
  const pending = new Map();
  let connected = false;
  let meeting = null;
  let segments = [];
  let pollTimer = null;
  let recordingLike = false;

  function post(msg) {
    // MCP Apps 视图统一使用 "*" 目标源，宿主通过 event.source 校验来源
    window.parent.postMessage(msg, "*");
  }

  function request(method, params) {
    const id = nextId();
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      post({ jsonrpc: "2.0", id, method, params });
      setTimeout(() => {
        if (pending.has(id)) {
          pending.delete(id);
          reject(new Error("request timeout: " + method));
        }
      }, 20000);
    });
  }

  function notify(method, params) {
    post({ jsonrpc: "2.0", method, params });
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[c]);
  }

  function fmtMs(ms) {
    const s = Math.max(0, Math.floor((ms || 0) / 1000));
    return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  }

  const BADGE = [
    ["#ccfbf1", "#115e59"],
    ["#e0e7ff", "#3730a3"],
    ["#fef3c7", "#92400e"],
    ["#ffe4e6", "#9f1239"],
    ["#e0f2fe", "#075985"],
    ["#ede9fe", "#5b21b6"],
  ];

  function badgeStyle(name) {
    let h = 0;
    const s = String(name || "");
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    const [bg, fg] = BADGE[h % BADGE.length];
    return `background:${bg};color:${fg};`;
  }

  function render() {
    const root = document.getElementById("app");
    if (!root) return;

    if (!meeting) {
      root.innerHTML = '<div class="empty">正在加载会议信息…</div>';
      return;
    }

    const isEnded = meeting.status === "ended";
    const statusText = isEnded ? "已结束" : meeting.status === "recording" ? "准备就绪" : meeting.status;
    const statusColor = isEnded ? "#64748b" : recordingLike ? "#dc2626" : "#0f766e";
    const speakers = Array.from(new Set(segments.map((s) => s.speaker).filter(Boolean)));

    const segmentHtml = segments.length
      ? segments
          .slice(-8)
          .map(
            (s) => `
        <div class="seg">
          <div class="seg-head">
            <span class="spk" style="${badgeStyle(s.speaker || "说话人")}">${esc(s.speaker || "说话人")}</span>
            <span class="ts">${fmtMs(s.startMs)}</span>
          </div>
          <p class="src">${esc(s.text)}</p>
          ${s.translation ? `<p class="tr">${esc(s.translation)}</p>` : ""}
        </div>`,
          )
          .join("")
      : `<div class="empty-sm">${
          isEnded ? "这场会议没有逐字稿内容" : "还没有逐字稿。打开录音页开始录音后，这里会实时刷新。"
        }</div>`;

    root.innerHTML = `
      <div class="card">
        <div class="hd">
          <div class="hd-l">
            <div class="dot" style="background:${statusColor}"></div>
            <div class="titles">
              <h1>${esc(meeting.title)}</h1>
              <div class="meta">
                <span>${statusText}</span>
                <span class="sep">·</span>
                <span>${segments.length} 段</span>
                <span class="sep">·</span>
                <span>${fmtMs(meeting.durationMs)}</span>
                ${speakers.length ? `<span class="sep">·</span><span>${speakers.length} 位说话人</span>` : ""}
              </div>
            </div>
          </div>
          ${meeting.minutes ? '<span class="pill">已出纪要</span>' : ""}
        </div>

        <div class="actions">
          <button class="btn primary" data-act="open">
            <span class="ico">🎙</span>${isEnded ? "查看录音记录" : "打开录音页录音"}
          </button>
          <button class="btn" data-act="transcript">刷新逐字稿</button>
          <button class="btn" data-act="minutes" ${segments.length ? "" : "disabled"}>
            ${meeting.minutes ? "重新生成纪要" : "生成 AI 纪要"}
          </button>
          <button class="btn" data-act="ask">让 Agent 分析</button>
        </div>

        <div class="segs">${segmentHtml}</div>

        ${meeting.minutes && meeting.minutes.summary
          ? `<div class="minutes"><div class="mh">会议纪要</div><p>${esc(meeting.minutes.summary)}</p></div>`
          : ""}

        <div class="ft" id="hint"></div>
      </div>`;
  }

  function hint(text, kind) {
    const el = document.getElementById("hint");
    if (!el) return;
    el.textContent = text || "";
    el.className = "ft" + (kind ? " " + kind : "");
    if (text) setTimeout(() => { if (el.textContent === text) el.textContent = ""; }, 6000);
  }

  async function loadTranscript() {
    if (!meeting) return;
    try {
      const res = await request("tools/call", {
        name: "meeting_get_transcript",
        arguments: { meetingId: meeting.id },
      });
      const sc = res && res.structuredContent;
      if (sc && Array.isArray(sc.segments)) {
        segments = sc.segments;
        if (typeof sc.status === "string") meeting.status = sc.status;
        if (typeof sc.durationMs === "number") meeting.durationMs = sc.durationMs;
        if (sc.title) meeting.title = sc.title;
        render();
      }
    } catch {
      /* 静默：轮询失败不打扰用户 */
    }
  }

  async function callMinutes() {
    if (!meeting) return;
    hint("正在生成纪要…");
    try {
      const res = await request("tools/call", {
        name: "meeting_generate_minutes",
        arguments: { meetingId: meeting.id },
      });
      const sc = res && res.structuredContent;
      if (sc && sc.minutes) {
        meeting.minutes = sc.minutes;
        render();
        hint("纪要已生成");
      } else {
        hint("生成失败，请稍后重试", "warn");
      }
    } catch (e) {
      hint("生成失败：" + (e && e.message ? e.message : "未知错误"), "warn");
    }
  }

  async function openLive() {
    if (!meeting || !meeting.liveUrl) return;
    try {
      await request("ui/open-link", { url: meeting.liveUrl });
    } catch {
      hint("无法自动打开，链接：" + meeting.liveUrl, "warn");
      if (navigator.clipboard) navigator.clipboard.writeText(meeting.liveUrl).catch(() => {});
    }
  }

  async function askAgent() {
    if (!meeting) return;
    const speakers = Array.from(new Set(segments.map((s) => s.speaker).filter(Boolean)));
    const lines = segments.slice(-12).map((s) => `[${fmtMs(s.startMs)}] ${s.speaker || "说话人"}：${s.text}`);
    const text =
      `请分析会议「${meeting.title}」的实时内容（${segments.length} 段，${speakers.length} 位说话人）。` +
      (lines.length ? `\n\n最近的逐字稿：\n${lines.join("\n")}` : "") +
      `\n\n请指出：1) 对方核心诉求 2) 我方风险点 3) 我下一步最该说的三句话。`;
    try {
      await request("ui/message", { role: "user", content: [{ type: "text", text }] });
    } catch {
      hint("当前客户端不支持从卡片发消息，可直接复制逐字稿给 Agent", "warn");
    }
  }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const act = btn.getAttribute("data-act");
    if (act === "open") openLive();
    else if (act === "transcript") { hint("正在刷新…"); void loadTranscript().then(() => hint("已刷新")); }
    else if (act === "minutes") void callMinutes();
    else if (act === "ask") void askAgent();
  });

  window.addEventListener("message", (event) => {
    // 仅接受来自父窗口的消息
    if (event.source !== window.parent) return;
    const msg = event.data;
    if (!msg || typeof msg !== "object") return;

    // 响应我们的请求
    if (msg.id != null && pending.has(msg.id)) {
      const p = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) p.reject(new Error(msg.error.message || "rpc error"));
      else p.resolve(msg.result);
      return;
    }

    // 宿主 → 视图 的通知
    if (msg.method === "ui/notifications/tool-result") {
      applyToolResult(msg.params);
      return;
    }
    if (msg.method === "ui/notifications/tool-input") {
      return;
    }
    if (msg.method === "ui/notifications/host-context-changed") {
      applyTheme(msg.params);
    }
  });

  function applyToolResult(params) {
    const sc = params && (params.structuredContent || (params.result && params.result.structuredContent));
    const source = sc || params || {};
    // 兼容三种返回结构：{ meeting: {...} }、{ meetingId, title, ... }、
    // 以及 meeting_list 的 { meetings: [...] }（取第一场）
    let m = source.meeting;
    if (!m && Array.isArray(source.meetings) && source.meetings.length > 0) m = source.meetings[0];
    if (!m) m = source;

    const id = m.meetingId || m.id;
    if (!id) return;

    meeting = {
      id,
      title: m.title || "会议记录",
      status: m.status || "recording",
      liveUrl: m.liveUrl || (m.shareToken ? location.origin + "/live/" + m.shareToken : ""),
      durationMs: m.durationMs || 0,
      minutes: m.minutes || null,
      segmentCount: m.segmentCount || 0,
    };
    if (Array.isArray(source.segments)) segments = source.segments;
    else if (Array.isArray(m.segments)) segments = m.segments;
    render();
    startPolling();
  }

  function applyTheme(ctx) {
    if (!ctx || !ctx.theme) return;
    document.documentElement.dataset.theme = ctx.theme === "dark" ? "dark" : "light";
  }

  function startPolling() {
    if (pollTimer) return;
    pollTimer = setInterval(() => {
      if (!meeting || meeting.status === "ended") return;
      void loadTranscript();
    }, 12000);
  }

  async function connect() {
    try {
      const res = await request("ui/initialize", {
        appInfo: { name: "agent-meet-recorder", version: "0.1.0" },
        appCapabilities: { tools: {}, availableDisplayModes: ["inline", "fullscreen"] },
        protocolVersion: PROTOCOL_VERSION,
      });
      connected = true;
      notify("ui/notifications/initialized", {});
      const ctx = res && res.hostContext;
      if (ctx) applyTheme(ctx);
      hint("已连接 " + ((res && res.hostInfo && res.hostInfo.name) || "宿主"));
    } catch {
      // 独立打开（非 MCP 宿主）时无桥接，展示提示
      const root = document.getElementById("app");
      if (root) {
        root.innerHTML =
          '<div class="empty">此卡片需在支持 MCP Apps 的 AI 客户端中打开（如 Claude）。<br/>你也可以直接访问 AgentMeet 控制台使用完整录音功能。</div>';
      }
    }
  }

  render();
  void connect();
})();
