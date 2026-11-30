import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  Headphones,
  KeyRound,
  Languages,
  MessageSquare,
  Mic,
  ShieldCheck,
  Sparkles,
  Users,
  Webhook,
} from "lucide-react";

/* ─── 品牌小件 ─────────────────────────────────────────────── */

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

function Bars({ className = "" }: { className?: string }) {
  return (
    <span className={`st-bars ${className}`}>
      <i />
      <i />
      <i />
    </span>
  );
}

/* ─── 内容 ─────────────────────────────────────────────────── */

const STATS = [
  { v: "6", k: "MCP TOOL" },
  { v: "0", k: "客户端安装" },
  { v: "2", k: "路音频混录" },
  { v: "3", k: "实时回调事件" },
];

const CAPABILITIES = [
  {
    icon: MessageSquare,
    title: "对话流里直接出卡片",
    desc: "基于 MCP Apps，Agent 调用工具后对话里直接渲染可交互录音卡片。看逐字稿、开录音、出纪要，都不离开对话。",
  },
  {
    icon: Headphones,
    title: "双路混录",
    desc: "麦克风与浏览器标签页音频同时采集实时混音。戴耳机开线上会，双方声音都进逐字稿，不用外放。",
  },
  {
    icon: Languages,
    title: "先出原文，再补译文",
    desc: "转写与翻译解耦：原文毫秒级上屏，译文异步补齐不阻塞实时流。中英互译，亦可重译为日西德法。",
  },
  {
    icon: Users,
    title: "声纹认人",
    desc: "36 维 MFCC 加基频聚类，纯 TypeScript，零 Python 依赖。点标签改名，改成已有名字自动合并声纹。",
  },
  {
    icon: KeyRound,
    title: "免登录录音链接",
    desc: "Agent 调用即得专属链接。发给客户同事，点开就能录，不注册、不装 App。",
  },
  {
    icon: Webhook,
    title: "签名实时回调",
    desc: "每段识别即推送，会议结束与纪要就绪也推送，全部带 HMAC-SHA256 签名可验。",
  },
];

const TIERS = [
  {
    tier: "第一阶",
    title: "采集",
    items: ["16kHz PCM AudioWorklet", "停顿自动切段", "IndexedDB 弱网续传"],
    state: "已完成",
    active: false,
  },
  {
    tier: "第二阶",
    title: "理解",
    items: ["双语转写与异步翻译", "声纹说话人分离", "说话人改名与合并"],
    state: "已完成",
    active: false,
  },
  {
    tier: "第三阶",
    title: "交付",
    items: ["结构化会议纪要", "MCP 卡片与 REST API", "签名 Webhook 推送"],
    state: "已完成",
    active: true,
  },
];

const STEPS = [
  {
    n: "01",
    title: "注册，拿 API Key",
    desc: "自动创建工作区并签发首个 am_live_ 密钥，控制台一键复制 MCP 配置。",
  },
  {
    n: "02",
    title: "把配置粘进 Agent",
    desc: "Cursor、Claude、Dify、Coze 或自建 Agent 直连 /api/mcp，不写胶水代码。",
  },
  {
    n: "03",
    title: "Agent 发起会议",
    desc: "Agent 调 meeting_start 拿到免登录录音链接，转给真人打开。",
  },
  {
    n: "04",
    title: "边开会边参与",
    desc: "会议中随时拉取逐字稿，做实时提醒、话术建议与异议应对。",
  },
];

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

/* ─── 页面 ─────────────────────────────────────────────────── */

export default function HomePage() {
  return (
    <div className="bg-void text-bone">
      {/* 顶栏：只放标志、导航、一个动作 */}
      <header className="sticky top-0 z-50 border-b border-[#2E3038] bg-void/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1180px] items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Steplan AgentMeet">
            <Mark size={24} />
            <span className="st-latin text-[15px] text-bone">agentmeet</span>
          </Link>
          <nav className="hidden items-center gap-8 md:flex">
            {[
              ["能力", "#capabilities"],
              ["接入", "#mcp"],
              ["流程", "#workflow"],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="text-[13px] text-[#B4B6AF] transition-colors hover:text-bone"
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-[13px] text-[#B4B6AF] transition-colors hover:text-bone">
              登录
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 rounded-full bg-lime px-4 py-2 text-[13px] font-semibold text-void transition-opacity hover:opacity-88"
            >
              免费开始
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <img
          src="/brand/texture/texture-wide.png"
          alt=""
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-16 w-[860px] max-w-none opacity-[0.5] mix-blend-screen select-none"
        />
        <div className="relative mx-auto max-w-[1180px] px-6 pb-24 pt-20 sm:pt-28">
          <h1 className="st-display max-w-[15em] text-[52px] leading-[1.04] text-bone sm:text-[76px] lg:text-[92px]">
            给任何 AI Agent
            <br />
            装上<span className="st-hl-lime ml-1">实时会议耳朵</span>
          </h1>

          <p className="mt-9 max-w-[34em] text-[17px] leading-[1.75] text-[#B4B6AF]">
            一段 MCP 配置，Agent 就能发起免登录实时录音，边开会边读双语逐字稿与声纹说话人。
            会中出谋划策，会后直接产出结构化纪要。
          </p>

          <div className="mt-11 flex flex-wrap items-center gap-3">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-full bg-lime px-6 py-3.5 text-[14px] font-semibold text-void transition-opacity hover:opacity-88"
            >
              获取 MCP 配置
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#mcp"
              className="inline-flex items-center gap-2 rounded-full border border-[#3A3C44] px-6 py-3.5 text-[14px] font-medium text-bone transition-colors hover:border-graphite hover:bg-[#1F2027]"
            >
              看接入方式
            </a>
          </div>

          {/* 规格条 */}
          <div className="mt-16 flex flex-wrap items-center gap-x-8 gap-y-3">
            {["MCP STREAMABLE HTTP", "REST API V1", "HMAC WEBHOOK"].map((t) => (
              <span key={t} className="st-label text-graphite">
                {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 数字条 */}
      <section className="border-y border-[#2E3038]">
        <div className="mx-auto grid max-w-[1180px] grid-cols-2 divide-x divide-[#2E3038] px-6 md:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.k} className="px-2 py-9 first:pl-0">
              <p className="st-display text-[42px] leading-none text-lime">{s.v}</p>
              <p className="st-label mt-2.5 text-graphite">{s.k}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 能力 */}
      <section id="capabilities" className="bg-bone py-24 text-ink">
        <div className="mx-auto max-w-[1180px] px-6">
          <div className="flex flex-wrap items-end justify-between gap-6 border-b border-line-light pb-8">
            <h2 className="st-display max-w-[16em] text-[38px] leading-[1.1] text-void sm:text-[46px]">
              会议这块，做成三层
            </h2>
            <Bars className="mb-2 text-void" />
          </div>

          <div className="mt-12 grid gap-px overflow-hidden rounded-2xl bg-line-light sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((c) => {
              const Icon = c.icon;
              return (
                <div key={c.title} className="bg-white p-7 transition-colors hover:bg-bone">
                  <Icon className="h-[19px] w-[19px] text-void" strokeWidth={1.6} />
                  <h3 className="mt-5 text-[16px] font-semibold text-void">{c.title}</h3>
                  <p className="mt-2.5 text-[13.5px] leading-[1.75] text-muted-ink">{c.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 阶梯 */}
      <section className="bg-bone pb-24 text-ink">
        <div className="mx-auto max-w-[1180px] px-6">
          <h2 className="st-display text-[38px] leading-[1.1] text-void sm:text-[46px]">
            从一段声音，到一份纪要
          </h2>

          {/* 逐级升高的卡片：顶边依次上移，底边对齐 */}
          <div className="mt-12 flex items-end gap-4 overflow-x-auto pb-1">
            {TIERS.map((t, i) => (
              <div
                key={t.tier}
                className="min-w-[248px] flex-1"
                style={{ marginTop: i === 0 ? 0 : i === 1 ? -40 : -80 }}
              >
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10.5px] tracking-[0.1em] ${
                    t.active
                      ? "bg-void text-bone"
                      : "border border-void/25 text-void"
                  }`}
                  style={{ fontFamily: "var(--st-font-mono)" }}
                >
                  {t.active && <span className="st-dot h-1.5 w-1.5 bg-lime" />}
                  {t.tier} · {t.state}
                </span>

                <div
                  className={`mt-3 rounded-xl p-6 ${
                    t.active ? "bg-void text-bone" : "bg-white text-ink"
                  }`}
                >
                  <p className={`st-display text-[26px] ${t.active ? "text-lime" : "text-void"}`}>
                    {t.title}
                  </p>
                  <ul className="mt-4 space-y-2.5">
                    {t.items.map((item) => (
                      <li
                        key={item}
                        className={`flex items-start gap-2 text-[13px] leading-[1.6] ${
                          t.active ? "text-[#B4B6AF]" : "text-muted-ink"
                        }`}
                      >
                        <span
                          className={`mt-[7px] st-dot h-1 w-1 ${
                            t.active ? "bg-lime" : "bg-void"
                          }`}
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
          <p className="st-label mt-6 text-graphite">VOID · BONE · GRAPHITE · ACID LIME</p>
        </div>
      </section>

      {/* MCP 接入 */}
      <section id="mcp" className="border-y border-[#2E3038] py-24">
        <div className="mx-auto grid max-w-[1180px] gap-14 px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div>
            <h2 className="st-display text-[38px] leading-[1.1] text-bone sm:text-[46px]">
              标准协议
              <br />
              粘上就能用
            </h2>
            <p className="mt-6 max-w-[30em] text-[15px] leading-[1.8] text-[#B4B6AF]">
              实现 MCP Streamable HTTP（JSON-RPC 2.0），端点固定{" "}
              <code className="rounded bg-[#1F2027] px-1.5 py-0.5 text-[13px] text-lime">/api/mcp</code>
              ，Bearer 鉴权。同时实现了 MCP Apps 扩展，工具结果在支持的客户端里直接渲染成可交互卡片。
            </p>

            <div className="mt-9 space-y-px overflow-hidden rounded-xl border border-[#2E3038]">
              {[
                ["meeting_start", "建会，返回录音链接"],
                ["meeting_get_transcript", "实时读双语逐字稿"],
                ["meeting_list", "列出工作区会议"],
                ["meeting_rename_speaker", "说话人改名 / 合并"],
                ["meeting_generate_minutes", "生成结构化纪要"],
                ["meeting_stop", "结束会议并回调"],
              ].map(([name, desc]) => (
                <div
                  key={name}
                  className="flex flex-wrap items-baseline gap-x-4 gap-y-1 bg-[#14151A] px-4 py-3"
                >
                  <code
                    className="text-[12.5px] text-lime"
                    style={{ fontFamily: "var(--st-font-mono)" }}
                  >
                    {name}
                  </code>
                  <span className="text-[12.5px] text-graphite">{desc}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#2E3038] bg-[#0C0D10]">
            <div className="flex items-center justify-between border-b border-[#2E3038] px-5 py-3">
              <span className="st-label text-graphite">MCP · MCP.JSON</span>
              <span className="st-label rounded-full bg-lime px-2 py-0.5 text-void">READY</span>
            </div>
            <pre
              className="overflow-x-auto px-5 py-5 text-[12.5px] leading-[1.9] text-[#B4B6AF]"
              style={{ fontFamily: "var(--st-font-mono)" }}
            >
              {MCP_JSON}
            </pre>
            <div className="border-t border-[#2E3038] px-5 py-4">
              <p className="st-label text-graphite">ALSO AVAILABLE · REST + WEBHOOK</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {[
                  "POST /api/v1/meetings",
                  "GET …/transcript",
                  "POST …/minutes",
                  "segment.created",
                ].map((t) => (
                  <span
                    key={t}
                    className="rounded border border-[#3A3C44] px-2 py-1 text-[11px] text-[#B4B6AF]"
                    style={{ fontFamily: "var(--st-font-mono)" }}
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 流程 */}
      <section id="workflow" className="bg-bone py-24 text-ink">
        <div className="mx-auto max-w-[1180px] px-6">
          <h2 className="st-display text-[38px] leading-[1.1] text-void sm:text-[46px]">
            四步，Agent 上岗
          </h2>

          <div className="mt-12 divide-y divide-line-light border-y border-line-light">
            {STEPS.map((s) => (
              <div key={s.n} className="grid gap-3 py-7 sm:grid-cols-[64px_240px_1fr] sm:items-baseline">
                <span
                  className="st-label text-graphite"
                  style={{ fontFamily: "var(--st-font-mono)" }}
                >
                  {s.n}
                </span>
                <h3 className="text-[17px] font-semibold text-void">{s.title}</h3>
                <p className="text-[13.5px] leading-[1.75] text-muted-ink">{s.desc}</p>
              </div>
            ))}
          </div>

          {/* 保障 */}
          <div className="mt-14 grid gap-4 sm:grid-cols-3">
            {[
              { icon: ShieldCheck, t: "租户隔离", d: "每个账号独立工作区，会议与密钥互不可见。" },
              { icon: Clock, t: "弱网不丢音", d: "浏览器端排队重传，断网恢复后自动续传。" },
              { icon: KeyRound, t: "密钥可吊销", d: "API Key 哈希存储，随时吊销，调用可追溯。" },
            ].map((b) => {
              const Icon = b.icon;
              return (
                <div key={b.t} className="rounded-xl border border-line-light bg-white p-5">
                  <Icon className="h-[17px] w-[17px] text-void" strokeWidth={1.7} />
                  <p className="mt-3 text-[13.5px] font-semibold text-void">{b.t}</p>
                  <p className="mt-1.5 text-[12.5px] leading-[1.7] text-muted-ink">{b.d}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 酸绿主张块（整页唯一满版绿） */}
      <section className="bg-lime text-void">
        <div className="mx-auto max-w-[1180px] px-6 py-24">
          <p className="st-display max-w-[20em] text-[36px] leading-[1.15] sm:text-[52px]">
            只带最核心的，
            <br />
            去最远的地方。
          </p>
          <p className="st-label mt-6 text-void/70">SEND ONLY WHAT MATTERS</p>

          <div className="mt-12 flex flex-wrap items-center gap-3">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-full bg-void px-6 py-3.5 text-[14px] font-semibold text-lime transition-opacity hover:opacity-90"
            >
              免费开始
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#mcp"
              className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-void px-6 py-3.5 text-[14px] font-medium text-void transition-colors hover:bg-void hover:text-lime"
            >
              接入文档
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* 页脚 */}
      <footer className="border-t border-[#2E3038] bg-void">
        <div className="mx-auto flex max-w-[1180px] flex-col gap-5 px-6 py-9 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <span className="st-dot h-2 w-2 bg-lime" />
            <span
              className="text-[11px] tracking-[0.14em] text-[#B4B6AF]"
              style={{ fontFamily: "var(--st-font-mono)" }}
            >
              STEPLAN 阶梯计划
            </span>
          </div>

          <div className="flex items-center gap-6">
            {[
              ["能力", "#capabilities"],
              ["接入", "#mcp"],
              ["流程", "#workflow"],
              ["文档", "/docs"],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="text-[12px] text-graphite transition-colors hover:text-bone"
              >
                {label}
              </a>
            ))}
            <a
              href="https://steplan.ai"
              className="text-[12px] text-[#B4B6AF] transition-colors hover:text-lime"
              style={{ fontFamily: "var(--st-font-mono)" }}
            >
              steplan.ai
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
