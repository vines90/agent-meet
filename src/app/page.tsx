import Link from "next/link";
import {
  ArrowRight,
  Check,
  CircleDot,
  Clock,
  Code2,
  Headphones,
  KeyRound,
  Languages,
  MessageSquare,
  Mic,
  Plug,
  Radio,
  ShieldCheck,
  Sparkles,
  Terminal,
  Users,
  Webhook,
  Workflow,
} from "lucide-react";

const MCP_SNIPPET = `{
  "mcpServers": {
    "agent-meeting": {
      "url": "https://agent-meeting.steplan.ai/api/mcp",
      "headers": {
        "Authorization": "Bearer am_live_xxx"
      }
    }
  }
}`;

const CURL_SNIPPET = `curl -X POST https://agent-meeting.steplan.ai/api/v1/meetings \\
  -H "Authorization: Bearer am_live_xxx" \\
  -H "Content-Type: application/json" \\
  -d '{"title":"客户需求访谈","targetLang":"auto"}'`;

const TOOLS = [
  { name: "meeting_start", desc: "建会并返回免登录录音链接" },
  { name: "meeting_get_transcript", desc: "实时读取双语逐字稿" },
  { name: "meeting_list", desc: "列出工作区会议" },
  { name: "meeting_rename_speaker", desc: "说话人改名/合并声纹" },
  { name: "meeting_generate_minutes", desc: "生成结构化 AI 纪要" },
  { name: "meeting_stop", desc: "结束会议并触发回调" },
];

const MCP_CONSOLE = `> initialize
< { "serverInfo": { "name": "agent-meet" } }

> tools/call  meeting_start
< { "meetingId": "9f2c…",
    "liveUrl": "…/live/6cQ1…" }

> tools/call  meeting_get_transcript
< { "segments": [
    { "speaker": "说话人1",
      "text": "This quarter we…",
      "translation": "这个季度我们…" }
] }`;

const FEATURES = [
  {
    icon: MessageSquare,
    title: "对话流内直接出卡片",
    desc: "基于 MCP Apps 扩展，Agent 调用工具后对话里直接渲染可交互录音卡片：看实时逐字稿、开录音页、生成纪要、让 Agent 分析，都不用离开对话。",
  },
  {
    icon: Headphones,
    title: "双路混录，戴耳机也能全录",
    desc: "麦克风 + 浏览器标签页/系统音频同时采集并实时混音。开 Zoom、Meet、Teams、腾讯会议时无需外放、无需安装桌面客户端，双方声音都进逐字稿。",
  },
  {
    icon: Languages,
    title: "先出原文，再异步补译",
    desc: "转写与翻译解耦：原文毫秒级上屏，译文异步补齐不阻塞实时流。中英自动互译，亦可一键重译为日/西/德/法。",
  },
  {
    icon: Users,
    title: "声纹分离，自动认人",
    desc: "纯 TypeScript 36 维 MFCC + 基频声纹聚类，零 Python 依赖、可直接跑在 Serverless。点击标签即可改名，改成已有名字会自动合并声纹质心。",
  },
  {
    icon: KeyRound,
    title: "免登录 Token 录音链接",
    desc: "Agent 调用 meeting_start 即得专属 /live/[token] 链接。发给客户、同事，点开就能录，无需注册、无需装 App。",
  },
  {
    icon: Webhook,
    title: "HMAC 签名实时回调",
    desc: "每识别一段即推送 segment.created，会议结束推送 meeting.ended，纪要就绪推送 minutes.ready，全部带 sha256 签名可验。",
  },
  {
    icon: Sparkles,
    title: "结构化纪要，非摘要堆砌",
    desc: "自动提炼摘要、关键决议、待办行动项（含负责人与时限）、客户诉求、风险与下一步建议，支持一键导出 Markdown。",
  },
];

const STEPS = [
  {
    n: "01",
    title: "注册并拿 API Key",
    desc: "注册即自动创建工作区并签发首个 am_live_ 密钥，控制台可一键复制完整 MCP 配置。",
  },
  {
    n: "02",
    title: "把 MCP 配置粘进 Agent",
    desc: "Cursor、Claude Desktop、Dify、Coze 或自建 Agent 均可直连 /api/mcp，无需写一行胶水代码。",
  },
  {
    n: "03",
    title: "Agent 发起会议",
    desc: "Agent 调用 meeting_start，拿到免登录录音链接并转给真人打开。",
  },
  {
    n: "04",
    title: "Agent 边开会边参与",
    desc: "会议进行中随时 meeting_get_transcript 读取最新内容，做实时提醒、话术建议、异议应对。",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-15 max-w-6xl items-center justify-between px-5">
          <Link href="/" className="flex items-center gap-2 font-semibold text-slate-900">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-700 text-white">
              <Radio className="h-4 w-4" />
            </span>
            <span className="text-[15px] tracking-tight">AgentMeet</span>
            <span className="ml-1 hidden rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 sm:inline">
              by Steplan
            </span>
          </Link>
          <nav className="hidden items-center gap-7 text-[13px] font-medium text-slate-600 md:flex">
            <a href="#features" className="hover:text-slate-900">能力</a>
            <a href="#mcp" className="hover:text-slate-900">MCP 接入</a>
            <a href="#how" className="hover:text-slate-900">工作流</a>
            <a href="#api" className="hover:text-slate-900">API</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-lg px-3 py-1.5 text-[13px] font-medium text-slate-600 hover:text-slate-900"
            >
              登录
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3.5 py-1.5 text-[13px] font-semibold text-white shadow-sm transition hover:bg-teal-800"
            >
              免费开始
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-slate-200/70">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_-10%,rgba(15,118,110,0.10),transparent)]"
          />
          <div className="relative mx-auto max-w-6xl px-5 pb-16 pt-16 sm:pt-20">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-[11px] font-semibold tracking-wide text-teal-800">
                <CircleDot className="h-3 w-3" />
                Agent-Native Meeting Infrastructure
              </span>
              <h1 className="mt-6 text-[40px] font-bold leading-[1.1] tracking-[-0.02em] text-slate-900 sm:text-[56px]">
                给任何 AI Agent
                <br />
                <span className="text-teal-700">装上实时会议耳朵</span>
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-slate-600 sm:text-base">
                一段 MCP 配置，Cursor、Claude、Dify、Coze 或你的自建 Agent 就能发起免登录实时录音，
                边开会边读双语逐字稿与声纹说话人，会中实时出谋划策，会后一键产出结构化纪要。
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
                >
                  获取 API Key & MCP 配置
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#mcp"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <Terminal className="h-4 w-4" />
                  查看接入方式
                </a>
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[12px] text-slate-500">
                <span className="inline-flex items-center gap-1"><Check className="h-3.5 w-3.5 text-teal-600" />无需安装客户端</span>
                <span className="inline-flex items-center gap-1"><Check className="h-3.5 w-3.5 text-teal-600" />零登录录音页</span>
                <span className="inline-flex items-center gap-1"><Check className="h-3.5 w-3.5 text-teal-600" />标准 MCP 协议</span>
              </div>
            </div>

            {/* 双栏预览 */}
            <div className="mx-auto mt-14 grid max-w-5xl gap-4 lg:grid-cols-2">
              <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5">
                  <span className="font-mono text-[11px] text-slate-400">cursor · mcp.json</span>
                  <span className="rounded bg-teal-900/60 px-2 py-0.5 font-mono text-[10px] text-teal-300">
                    Streamable HTTP
                  </span>
                </div>
                <pre className="overflow-x-auto px-4 py-4 font-mono text-[11.5px] leading-6 text-teal-200">
                  {MCP_SNIPPET}
                </pre>
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
                  <span className="text-[11px] font-medium text-slate-500">现场逐字稿</span>
                  <span className="inline-flex items-center gap-1 rounded bg-red-50 px-2 py-0.5 text-[10px] font-medium text-red-600">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" />
                    REC
                  </span>
                </div>
                <div className="space-y-3 px-4 py-4 text-[12.5px] leading-relaxed">
                  <div>
                    <span className="mr-1.5 rounded border border-teal-200 bg-teal-50 px-1.5 py-0.5 text-[10px] font-medium text-teal-800">
                      说话人1
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">00:12</span>
                    <p className="mt-1 text-slate-900">我们这个季度主要想解决交货周期的问题。</p>
                    <p className="mt-0.5 text-teal-800/90">The main thing we want to solve this quarter is lead time.</p>
                  </div>
                  <div>
                    <span className="mr-1.5 rounded border border-indigo-200 bg-indigo-50 px-1.5 py-0.5 text-[10px] font-medium text-indigo-800">
                      说话人2
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">00:19</span>
                    <p className="mt-1 text-slate-900">Understood — is 45 days acceptable if we prioritize your SKUs?</p>
                    <p className="mt-0.5 text-teal-800/90">明白——如果我们优先排产你的 SKU，45 天可以接受吗？</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
                    <span className="font-medium text-slate-700">Agent 实时建议：</span>
                    对方关注交期，建议给出分批发货方案并锁定首批 30% 订单。
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 数字条 */}
        <section className="border-b border-slate-200/70 bg-slate-50/70">
          <div className="mx-auto grid max-w-6xl grid-cols-2 divide-x divide-slate-200/80 px-5 md:grid-cols-4">
            {[
              { k: "6", v: "标准 MCP Tool" },
              { k: "0", v: "录音端需装客户端" },
              { k: "2", v: "路音频实时混录" },
              { k: "3", v: "类 Webhook 事件" },
            ].map((s) => (
              <div key={s.v} className="px-4 py-7 text-center">
                <p className="text-[26px] font-bold tracking-tight text-teal-700">{s.k}</p>
                <p className="mt-1 text-[12px] text-slate-500">{s.v}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 能力 */}
        <section id="features" className="mx-auto max-w-6xl px-5 py-20">
          <div className="max-w-2xl">
            <h2 className="text-[28px] font-bold tracking-tight text-slate-900 sm:text-[34px]">
              会议能力，做成一堵墙
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
              不只是「转个文字」。从采集、分离、翻译到纪要，每一层都按生产可用标准实现。
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="group rounded-xl border border-slate-200 bg-white p-5 transition hover:border-teal-300 hover:shadow-sm"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-700 transition group-hover:bg-teal-100">
                    <Icon className="h-[18px] w-[18px]" />
                  </div>
                  <h3 className="mt-3.5 text-[14px] font-semibold text-slate-900">{f.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* MCP 接入 */}
        <section id="mcp" className="border-y border-slate-200/70 bg-slate-50/60">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-start">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-teal-700">
                  <Plug className="h-3.5 w-3.5" />
                  MCP Server
                </span>
                <h2 className="mt-3 text-[28px] font-bold tracking-tight text-slate-900 sm:text-[34px]">
                  标准协议，粘上就能用
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                  实现 MCP Streamable HTTP（JSON-RPC 2.0），端点固定为
                  <code className="mx-1 rounded bg-white px-1.5 py-0.5 font-mono text-[12.5px] text-teal-800">
                    /api/mcp
                  </code>
                  ，用 Bearer API Key 鉴权。所有主流 Agent 客户端都能直连。
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {["Cursor", "Claude Desktop", "Dify", "Coze", "自建 Agent"].map((n) => (
                    <span
                      key={n}
                      className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[12px] font-medium text-slate-600"
                    >
                      {n}
                    </span>
                  ))}
                </div>

                <div className="mt-7 divide-y divide-slate-200/80 rounded-xl border border-slate-200 bg-white">
                  {TOOLS.map((t) => (
                    <div key={t.name} className="flex items-baseline gap-3 px-4 py-2.5">
                      <code className="shrink-0 font-mono text-[12px] font-semibold text-teal-800">{t.name}</code>
                      <span className="text-[12.5px] text-slate-500">{t.desc}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-xl">
                <div className="flex items-center gap-2 border-b border-slate-800 px-4 py-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                  <span className="ml-2 font-mono text-[11px] text-slate-400">agent-meeting MCP</span>
                </div>
                <pre className="overflow-x-auto px-4 py-4 font-mono text-[11.5px] leading-6 text-slate-300">
                  {MCP_CONSOLE}
                </pre>
              </div>
            </div>
          </div>
        </section>

        {/* 工作流 */}
        <section id="how" className="mx-auto max-w-6xl px-5 py-20">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-teal-700">
              <Workflow className="h-3.5 w-3.5" />
              Workflow
            </span>
            <h2 className="mt-3 text-[28px] font-bold tracking-tight text-slate-900 sm:text-[34px]">
              四步接入，Agent 会上岗
            </h2>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s) => (
              <div key={s.n} className="relative rounded-xl border border-slate-200 bg-white p-5">
                <span className="font-mono text-[11px] font-semibold text-teal-600">{s.n}</span>
                <h3 className="mt-2 text-[14px] font-semibold text-slate-900">{s.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* API */}
        <section id="api" className="border-t border-slate-200/70 bg-slate-50/60">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-teal-700">
                  <Code2 className="h-3.5 w-3.5" />
                  REST + Webhook
                </span>
                <h2 className="mt-3 text-[28px] font-bold tracking-tight text-slate-900 sm:text-[34px]">
                  不想用 MCP？REST 也齐全
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                  同一套 API Key，直接走 REST 建会、拉逐字稿、出纪要；或用签名 Webhook
                  把每一段识别结果实时推进你自己的 CRM、工单或数据仓库。
                </p>
                <ul className="mt-6 space-y-2.5">
                  {[
                    "POST /api/v1/meetings — 建会并返回录音链接",
                    "GET /api/v1/meetings/{id}/transcript — 增量拉取逐字稿",
                    "POST /api/v1/meetings/{id}/minutes — 生成结构化纪要",
                    "segment.created / meeting.ended / minutes.ready — 签名回调",
                  ].map((t) => (
                    <li key={t} className="flex items-start gap-2 text-[13px] text-slate-700">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
                      <code className="font-mono text-[12.5px]">{t}</code>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-xl">
                <div className="border-b border-slate-800 px-4 py-2.5 font-mono text-[11px] text-slate-400">
                  terminal
                </div>
                <pre className="overflow-x-auto px-4 py-4 font-mono text-[11.5px] leading-6 text-teal-200">
                  {CURL_SNIPPET}
                </pre>
              </div>
            </div>
          </div>
        </section>

        {/* 安全 */}
        <section className="mx-auto max-w-6xl px-5 py-16">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { icon: ShieldCheck, t: "租户隔离", d: "每个账号独立工作区，会议、逐字稿、密钥互不可见。" },
              { icon: Clock, t: "弱网不丢音", d: "浏览器端 IndexedDB 排队重传，断网恢复后自动续传。" },
              { icon: KeyRound, t: "密钥可吊销", d: "API Key 哈希存储、支持随时吊销，调用时间可追溯。" },
            ].map((b) => {
              const Icon = b.icon;
              return (
                <div key={b.t} className="rounded-xl border border-slate-200 bg-white p-5">
                  <Icon className="h-[18px] w-[18px] text-teal-700" />
                  <p className="mt-2.5 text-[13.5px] font-semibold text-slate-900">{b.t}</p>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-slate-600">{b.d}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-slate-200/70">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <div className="rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-white px-8 py-12 text-center">
              <h2 className="text-[26px] font-bold tracking-tight text-slate-900 sm:text-[32px]">
                让 Agent 第一次真正听懂会议
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-[14.5px] leading-relaxed text-slate-600">
                注册即得工作区与 API Key，三分钟完成接入。
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
                >
                  免费开始
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  已有账号，登录
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-7 text-[12px] text-slate-500 sm:flex-row">
          <div className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded bg-teal-700 text-white">
              <Mic className="h-2.5 w-2.5" />
            </span>
            <span>AgentMeet — Agent-Native 会议基础设施</span>
          </div>
          <div className="flex items-center gap-5">
            <a href="#features" className="hover:text-slate-800">能力</a>
            <a href="#mcp" className="hover:text-slate-800">MCP</a>
            <a href="#api" className="hover:text-slate-800">API</a>
            <Link href="/register" className="hover:text-slate-800">注册</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
