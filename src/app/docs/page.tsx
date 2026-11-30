import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "接入文档 — MCP 与 REST API",
  description:
    "AgentMeet 接入文档：MCP Streamable HTTP 工具清单、MCP Apps 卡片、REST API v1 端点、Webhook HMAC-SHA256 验签。",
};

function Mark({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} aria-hidden>
      <path
        fill="#FFFFFF"
        d="M37.95 143.86 Q34.95 143.86 36.7 141.42 L89.19 68.29 Q90.94 65.86 93.94 65.86 L115.65 65.86 Q118.65 65.86 119.86 68.61 L128.81 89.11 Q130.01 91.86 127.01 91.86 L105.3 91.86 Q102.3 91.86 101.9 90.95 L101.82 90.77 Q101.43 89.86 99.68 92.29 L77.33 123.42 Q75.58 125.86 78.58 125.86 L141.86 125.86 Q144.86 125.86 146.06 128.61 L162.88 167.11 Q164.08 169.86 161.08 169.86 L139.37 169.86 Q136.37 169.86 135.17 167.11 L126.21 146.61 Q125.01 143.86 122.01 143.86 Z M103.47 102.29 Q105.22 99.86 108.22 99.86 L130.51 99.86 Q133.51 99.86 134.71 102.61 L140.17 115.11 Q141.37 117.86 138.37 117.86 L95.29 117.86 Q92.29 117.86 94.04 115.42 Z M27.45 154.29 Q29.2 151.86 32.2 151.86 L94.91 151.86 Q97.91 151.86 96.16 154.29 L86.74 167.42 Q84.99 169.86 81.99 169.86 L19.28 169.86 Q16.28 169.86 18.03 167.42 Z"
      />
      <path fill="#C8FF2E" d="M94.01 44 A13.86 13.86 0 1 0 121.73 44 A13.86 13.86 0 1 0 94.01 44 Z" />
    </svg>
  );
}

const MCP_JSON = `{
  "mcpServers": {
    "agent-meeting": {
      "url": "https://agent-meeting.steplan.ai/api/mcp",
      "headers": { "Authorization": "Bearer am_live_xxx" }
    }
  }
}`;

const REST = `# 建会并拿到免登录录音链接
curl -X POST https://agent-meeting.steplan.ai/api/v1/meetings \\
  -H "Authorization: Bearer am_live_..." \\
  -H "Content-Type: application/json" \\
  -d '{"title":"客户需求访谈","translateEnabled":true,"targetLang":"auto"}'

# 增量拉取逐字稿
curl ".../api/v1/meetings/<id>/transcript?sinceSeq=0" \\
  -H "Authorization: Bearer am_live_..."

# 生成结构化纪要
curl -X POST ".../api/v1/meetings/<id>/minutes" \\
  -H "Authorization: Bearer am_live_..."`;

const VERIFY = `// Node.js 验签
import crypto from "node:crypto";

const expected = "sha256=" + crypto
  .createHmac("sha256", process.env.AGENTMEET_WEBHOOK_SECRET)
  .update(rawBody)
  .digest("hex");

crypto.timingSafeEqual(
  Buffer.from(expected),
  Buffer.from(req.headers["x-agentmeet-signature"]),
);`;

const TOOLS: [string, string, string][] = [
  ["meeting_start", "title?, translateEnabled?, targetLang?", "建会并返回免登录录音链接 liveUrl。"],
  ["meeting_get_transcript", "meetingId?, sinceSeq?", "读取逐字稿与译文；sinceSeq 用于增量拉取。"],
  ["meeting_list", "limit?", "列出工作区最近会议。"],
  ["meeting_rename_speaker", "from, to, meetingId?", "说话人改名；目标名已存在则合并声纹。"],
  ["meeting_generate_minutes", "meetingId?", "生成摘要、决议、待办、诉求、风险与下一步。"],
  ["meeting_stop", "meetingId?", "结束会议，汇总时长并触发 meeting.ended。"],
];

function Section({
  no,
  title,
  children,
}: {
  no: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-[#2E3038] pt-9">
      <div className="flex items-baseline gap-4">
        <span className="st-label text-graphite">{no}</span>
        <h2 className="st-display text-[24px] leading-tight text-bone">{title}</h2>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Code({ children }: { children: string }) {
  return (
    <pre
      className="mt-4 overflow-x-auto rounded-xl border border-[#2E3038] bg-[#0C0D10] px-5 py-4 text-[12.5px] leading-[1.9] text-[#B4B6AF]"
      style={{ fontFamily: "var(--st-font-mono)" }}
    >
      {children}
    </pre>
  );
}

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-void text-bone">
      <header className="sticky top-0 z-40 border-b border-[#2E3038] bg-void/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[900px] items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <Mark />
            <span className="st-latin text-[14px] text-bone">agentmeet</span>
          </Link>
          <div className="flex items-center gap-5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[12.5px] text-graphite transition-colors hover:text-bone"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              返回
            </Link>
            <Link
              href="/register"
              className="rounded-full bg-lime px-4 py-1.5 text-[12.5px] font-semibold text-void hover:opacity-88"
            >
              免费开始
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[900px] px-6 py-14">
        <h1 className="st-display text-[42px] leading-[1.1] text-bone">
          两条路，同一套密钥
        </h1>
        <p className="mt-5 max-w-[36em] text-[15px] leading-[1.8] text-[#B4B6AF]">
          标准 MCP Streamable HTTP 协议给 AI Agent 用，REST API v1 加签名 Webhook 给业务系统用。
          两者共用 <code className="rounded bg-[#1F2027] px-1.5 py-0.5 text-[13px] text-lime">am_live_</code>{" "}
          密钥。
        </p>

        <div className="mt-14 space-y-9">
          <Section no="01" title="MCP 配置">
            <p className="text-[13.5px] leading-[1.8] text-[#B4B6AF]">
              端点固定{" "}
              <code className="rounded bg-[#1F2027] px-1.5 py-0.5 text-[12.5px] text-lime">POST /api/mcp</code>
              ，Bearer 鉴权。粘贴到 Cursor、Claude Desktop、Dify 或任意 MCP 客户端。
            </p>
            <Code>{MCP_JSON}</Code>
          </Section>

          <Section no="02" title="工具清单">
            <div className="overflow-hidden rounded-xl border border-[#2E3038]">
              {TOOLS.map(([name, args, desc]) => (
                <div
                  key={name}
                  className="border-b border-[#2E3038] px-5 py-4 last:border-b-0"
                >
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <code className="text-[12.5px] text-lime" style={{ fontFamily: "var(--st-font-mono)" }}>
                      {name}
                    </code>
                    <code className="text-[11px] text-graphite" style={{ fontFamily: "var(--st-font-mono)" }}>
                      ({args})
                    </code>
                  </div>
                  <p className="mt-1.5 text-[13px] leading-[1.7] text-[#B4B6AF]">{desc}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section no="03" title="对话流内卡片（MCP Apps）">
            <p className="text-[13.5px] leading-[1.8] text-[#B4B6AF]">
              已实现 MCP Apps 扩展：会议类工具都带{" "}
              <code className="rounded bg-[#1F2027] px-1.5 py-0.5 text-[12.5px] text-lime">
                _meta.ui.resourceUri
              </code>
              ，并在{" "}
              <code className="rounded bg-[#1F2027] px-1.5 py-0.5 text-[12.5px] text-lime">
                resources/list
              </code>{" "}
              暴露{" "}
              <code className="rounded bg-[#1F2027] px-1.5 py-0.5 text-[12.5px] text-lime">
                ui://agent-meet/recorder.html
              </code>
              （MIME{" "}
              <code className="rounded bg-[#1F2027] px-1.5 py-0.5 text-[12.5px] text-lime">
                text/html;profile=mcp-app
              </code>
              ）。支持该扩展的客户端会把结果渲染成可交互卡片。
            </p>
            <ul className="mt-4 space-y-2 text-[13px] leading-[1.7] text-[#B4B6AF]">
              {[
                "卡片内查看状态、时长、说话人数与最近逐字稿（含译文）",
                "一键打开免登录录音页（ui/open-link）",
                "刷新逐字稿、生成纪要（卡片内反向 tools/call）",
                "「让 Agent 分析」把逐字稿整理成 prompt 发回对话（ui/message）",
                "不支持 MCP Apps 的客户端自动降级为可读 Markdown 卡片",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2.5">
                  <span className="st-dot mt-[8px] h-1 w-1 bg-lime" />
                  {t}
                </li>
              ))}
            </ul>
          </Section>

          <Section no="04" title="REST API v1">
            <p className="text-[13.5px] leading-[1.8] text-[#B4B6AF]">
              全部接口需{" "}
              <code className="rounded bg-[#1F2027] px-1.5 py-0.5 text-[12.5px] text-lime">
                Authorization: Bearer am_live_...
              </code>
            </p>
            <Code>{REST}</Code>
          </Section>

          <Section no="05" title="Webhook 验签">
            <p className="text-[13.5px] leading-[1.8] text-[#B4B6AF]">
              三类事件：
              <code className="mx-1 rounded bg-[#1F2027] px-1.5 py-0.5 text-[12px] text-lime">segment.created</code>
              <code className="mr-1 rounded bg-[#1F2027] px-1.5 py-0.5 text-[12px] text-lime">meeting.ended</code>
              <code className="rounded bg-[#1F2027] px-1.5 py-0.5 text-[12px] text-lime">minutes.ready</code>
              。推送时带{" "}
              <code className="mx-1 rounded bg-[#1F2027] px-1.5 py-0.5 text-[12px] text-lime">
                X-AgentMeet-Signature
              </code>
              。
            </p>
            <Code>{VERIFY}</Code>
          </Section>

          <Section no="06" title="免登录录音页">
            <p className="text-[13.5px] leading-[1.8] text-[#B4B6AF]">
              <code className="rounded bg-[#1F2027] px-1.5 py-0.5 text-[12.5px] text-lime">
                /live/&lt;shareToken&gt;
              </code>{" "}
              无需登录即可录音。支持「仅麦克风」与「双路混录（麦克风 + 标签页音频）」：前者适合线下或外放，
              后者适合戴耳机开线上会。页面内置弱网重传、实时双语字幕、说话人改名与纪要导出。
            </p>
          </Section>
        </div>

        <footer className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-[#2E3038] pt-6">
          <span className="st-label text-graphite">STEPLAN 阶梯计划</span>
          <a
            href="https://steplan.ai"
            className="text-[11px] text-graphite transition-colors hover:text-lime"
            style={{ fontFamily: "var(--st-font-mono)" }}
          >
            steplan.ai
          </a>
        </footer>
      </main>
    </div>
  );
}
