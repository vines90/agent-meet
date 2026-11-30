import Link from "next/link";
import { ArrowRight, Headphones, KeyRound, Languages, Mic, Radio, Sparkles, Webhook } from "lucide-react";

const MCP_SNIPPET = `{
  "mcpServers": {
    "agent-meet": {
      "url": "https://your-domain.com/api/mcp",
      "headers": {
        "Authorization": "Bearer am_live_your_api_key"
      }
    }
  }
}`;

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-15 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2 font-semibold text-slate-900">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-700 text-white">
              <Radio className="h-4 w-4" />
            </span>
            <span>AgentMeet</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900">
              登录
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3.5 py-2 text-sm font-medium text-white hover:bg-teal-800"
            >
              免费开始
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800">
              Agent-Native Meeting Infrastructure · MCP + REST + Webhook
            </span>
            <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              给任何 AI Agent
              <br />
              装上实时会议耳朵
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              只需 1 段 MCP 配置，Cursor、Claude、Dify、Coze 或你的自建 Agent 即可发起免登录实时录音页，
              边开会边读取双语逐字稿与声纹说话人，会中实时出谋划策，会后一键生成结构化纪要。
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-xs hover:bg-teal-800"
              >
                获取 API Key & MCP 配置
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                进入控制台
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5 text-slate-100 shadow-xl">
            <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
              <span>Cursor / Claude / Dify MCP 配置</span>
              <span className="rounded bg-teal-900/60 px-2 py-0.5 text-teal-300">Streamable HTTP</span>
            </div>
            <pre className="overflow-x-auto font-mono text-xs leading-6 text-teal-200">
              {MCP_SNIPPET}
            </pre>
            <div className="mt-4 border-t border-slate-800 pt-3 text-xs text-slate-400">
              内置 6 个标准 MCP Tool：
              <span className="ml-1 text-slate-200">
                meeting_start · meeting_get_transcript · meeting_list · meeting_rename_speaker ·
                meeting_generate_minutes · meeting_stop
              </span>
            </div>
          </div>
        </div>

        <div className="mt-20 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: Headphones,
              title: "双路混录 · 戴耳机也能全录",
              desc: "同时采集麦克风 + 浏览器标签页/系统音频，无需安装桌面客户端，适配 Zoom / Meet / Teams / 腾讯会议。",
            },
            {
              icon: Languages,
              title: "毫秒级转写 + 异步双语翻译",
              desc: "先落原文再异步补译，不阻塞实时流；支持中英自动互译及日/西/德/法多语种一键重译。",
            },
            {
              icon: Mic,
              title: "声纹说话人分离与合并",
              desc: "纯 TypeScript 36 维 MFCC+基频声纹聚类，零外部 Python 依赖；改名自动合并声纹质心。",
            },
            {
              icon: KeyRound,
              title: "免登录 Token 录音链接",
              desc: "Agent 调用 meeting_start 即返回专属 /live/[token] 链接，发给任何人点开即录。",
            },
            {
              icon: Webhook,
              title: "HMAC-SHA256 实时 Webhook",
              desc: "每识别一段立即推送 segment.created，会议结束与纪要就绪自动回调你的业务系统。",
            },
            {
              icon: Sparkles,
              title: "结构化 AI 会议纪要",
              desc: "自动提炼摘要、关键决议、待办行动项、客户诉求与风险建议，支持一键导出 Markdown。",
            },
          ].map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-3.5 text-sm font-semibold text-slate-900">{f.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
