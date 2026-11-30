import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, BookOpen, Radio } from "lucide-react";

export const metadata: Metadata = {
  title: "开发者接入文档 — MCP 与 REST API",
  description:
    "AgentMeet 接入文档：标准 MCP Streamable HTTP 协议工具清单、REST API v1 端点、Webhook HMAC-SHA256 验签方式。",
};

const MCP_JSON = `{
  "mcpServers": {
    "agent-meeting": {
      "url": "https://agent-meeting.steplan.ai/api/mcp",
      "headers": {
        "Authorization": "Bearer am_live_xxx"
      }
    }
  }
}`;

const REST_EXAMPLE = `# 创建会议并获取免登录录音链接
curl -X POST https://agent-meeting.steplan.ai/api/v1/meetings \\
  -H "Authorization: Bearer am_live_..." \\
  -H "Content-Type: application/json" \\
  -d '{"title": "客户需求访谈", "translateEnabled": true, "targetLang": "auto"}'

# 增量拉取实时逐字稿
curl "https://agent-meeting.steplan.ai/api/v1/meetings/<id>/transcript?sinceSeq=0" \\
  -H "Authorization: Bearer am_live_..."

# 一键生成结构化纪要
curl -X POST https://agent-meeting.steplan.ai/api/v1/meetings/<id>/minutes \\
  -H "Authorization: Bearer am_live_..."

# 结束会议（触发 meeting.ended）
curl -X POST https://agent-meeting.steplan.ai/api/v1/meetings/<id>/stop \\
  -H "Authorization: Bearer am_live_..."`;

const VERIFY_EXAMPLE = `// Node.js 验签示例
import crypto from "node:crypto";

const expected =
  "sha256=" +
  crypto.createHmac("sha256", process.env.AGENTMEET_WEBHOOK_SECRET!)
    .update(rawBody)
    .digest("hex");

if (crypto.timingSafeEqual(
  Buffer.from(expected), Buffer.from(req.headers["x-agentmeet-signature"] as string)
)) {
  // 签名有效，可安全处理事件
}`;

const TOOLS = [
  {
    name: "meeting_start",
    args: "title?, translateEnabled?, targetLang?",
    desc: "创建会议并返回免登录录音链接 liveUrl。targetLang 支持 auto（中英互译）/ zh / en / ja / es / de / fr。",
  },
  {
    name: "meeting_get_transcript",
    args: "meetingId?, sinceSeq?",
    desc: "读取逐字稿与译文。不传 meetingId 时自动取当前正在录音或最近的会议；sinceSeq 用于增量拉取。",
  },
  {
    name: "meeting_list",
    args: "limit?",
    desc: "列出工作区最近会议，含状态、时长、段落数、录音链接与是否已生成纪要。",
  },
  {
    name: "meeting_rename_speaker",
    args: "from, to, meetingId?",
    desc: "说话人改名。若目标名字已存在则自动合并，并同步声纹质心。",
  },
  {
    name: "meeting_generate_minutes",
    args: "meetingId?",
    desc: "生成结构化纪要：摘要、关键决议、待办行动项、客户诉求、风险与下一步。",
  },
  {
    name: "meeting_stop",
    args: "meetingId?",
    desc: "结束会议，汇总时长并触发 meeting.ended Webhook。",
  },
];

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-5">
          <Link href="/" className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-teal-700 text-white">
              <Radio className="h-3.5 w-3.5" />
            </span>
            AgentMeet
          </Link>
          <div className="flex items-center gap-3 text-[13px]">
            <Link href="/" className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900">
              <ArrowLeft className="h-3.5 w-3.5" />
              返回首页
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-teal-700 px-3 py-1.5 font-medium text-white hover:bg-teal-800"
            >
              免费开始
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-12">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-teal-700">
          <BookOpen className="h-3.5 w-3.5" />
          Documentation
        </span>
        <h1 className="mt-3 text-[30px] font-bold tracking-tight text-slate-900">开发者接入文档</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
          支持两条接入路径：标准 Streamable HTTP MCP 协议（推荐给 AI Agent）与 REST API v1 + 签名 Webhook。
          两者共用同一套 <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[13px]">am_live_</code> API Key。
        </p>

        <section className="mt-10">
          <h2 className="text-[19px] font-bold text-slate-900">1. MCP 配置</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-slate-600">
            端点固定为 <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[13px]">POST /api/mcp</code>，
            使用 Bearer 鉴权。把下面配置粘贴到 Cursor、Claude Desktop、Dify 或任意 MCP 客户端即可。
          </p>
          <pre className="mt-4 overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 px-4 py-4 font-mono text-[12px] leading-6 text-teal-200">
            {MCP_JSON}
          </pre>
        </section>

        <section className="mt-10">
          <h2 className="text-[19px] font-bold text-slate-900">2. MCP 工具清单</h2>
          <div className="mt-4 divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200">
            {TOOLS.map((t) => (
              <div key={t.name} className="px-4 py-3.5">
                <div className="flex flex-wrap items-baseline gap-2">
                  <code className="font-mono text-[13px] font-semibold text-teal-800">{t.name}</code>
                  <code className="font-mono text-[11.5px] text-slate-400">({t.args})</code>
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-slate-600">{t.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-[19px] font-bold text-slate-900">3. REST API v1</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-slate-600">
            所有接口都需要 <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[13px]">Authorization: Bearer am_live_...</code>。
          </p>
          <pre className="mt-4 overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 px-4 py-4 font-mono text-[12px] leading-6 text-teal-200">
            {REST_EXAMPLE}
          </pre>
        </section>

        <section className="mt-10">
          <h2 className="text-[19px] font-bold text-slate-900">4. 对话流内录音卡片（MCP Apps）</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-slate-600">
            服务端已实现 MCP Apps 扩展：所有会议类工具都带{" "}
            <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[12.5px]">
              _meta.ui.resourceUri
            </code>
            ，并在{" "}
            <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[12.5px]">resources/list</code>{" "}
            中暴露{" "}
            <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[12.5px]">
              ui://agent-meet/recorder.html
            </code>
            （MIME 为{" "}
            <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[12.5px]">
              text/html;profile=mcp-app
            </code>
            ）。支持该扩展的客户端（如 Claude）会把工具结果渲染成可交互卡片，而不是一坨 JSON。
          </p>
          <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-[13px] leading-relaxed text-slate-700">
            <p className="font-semibold text-slate-900">卡片内可直接操作：</p>
            <ul className="mt-1.5 list-inside list-disc space-y-1">
              <li>查看会议状态、时长、说话人数量与最近逐字稿（含译文）</li>
              <li>一键打开免登录录音页（通过 ui/open-link）</li>
              <li>刷新逐字稿、生成 AI 纪要（卡片内直接调 tools/call）</li>
              <li>「让 Agent 分析」把当前逐字稿整理成 prompt 发回对话（ui/message）</li>
            </ul>
            <p className="mt-2 text-slate-500">
              不支持 MCP Apps 的客户端会自动降级为可读的 Markdown 卡片，仍然是结构化信息而非原始 JSON。
            </p>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-[19px] font-bold text-slate-900">5. Webhook 事件与验签</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-slate-600">
            共三类事件：<code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[12.5px]">segment.created</code>、
            <code className="ml-1 rounded bg-slate-100 px-1 py-0.5 font-mono text-[12.5px]">meeting.ended</code>、
            <code className="ml-1 rounded bg-slate-100 px-1 py-0.5 font-mono text-[12.5px]">minutes.ready</code>。
            推送时携带 <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[12.5px]">X-AgentMeet-Event</code> 与{" "}
            <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[12.5px]">X-AgentMeet-Signature</code>。
          </p>
          <pre className="mt-4 overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 px-4 py-4 font-mono text-[12px] leading-6 text-teal-200">
            {VERIFY_EXAMPLE}
          </pre>
        </section>

        <section className="mt-10 rounded-xl border border-teal-200 bg-teal-50/60 p-5">
          <h2 className="text-[15px] font-semibold text-slate-900">免登录录音页</h2>
          <p className="mt-2 text-[13.5px] leading-relaxed text-slate-700">
            <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[12.5px]">
              /live/&lt;shareToken&gt;
            </code>{" "}
            无需登录即可打开录音。支持「仅麦克风」与「双路混录（麦克风 + 浏览器标签页/系统音频）」两种模式，
            前者适合线下会议或外放，后者适合戴耳机开线上会议。页面内置弱网重传、实时双语字幕、说话人改名与纪要导出。
          </p>
        </section>

        <div className="mt-12 border-t border-slate-200 pt-6 text-[12.5px] text-slate-500">
          需要更多信息？首页{" "}
          <Link href="/#mcp" className="text-teal-700 hover:underline">
            MCP 接入
          </Link>{" "}
          与{" "}
          <Link href="/#api" className="text-teal-700 hover:underline">
            REST API
          </Link>{" "}
          章节也包含示例。
        </div>
      </main>
    </div>
  );
}
