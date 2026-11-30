import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://agent-meeting.steplan.ai"),
  title: {
    default: "AgentMeet — 给任何 AI Agent 装上实时会议耳朵",
    template: "%s｜AgentMeet",
  },
  description:
    "Agent-Native 实时会议基础设施。标准 MCP 协议 + REST API，一段配置让 Cursor、Claude、Dify、Coze 或自建 Agent 发起免登录实时录音，边开会边读双语逐字稿与声纹说话人，会后一键生成结构化纪要。",
  keywords: [
    "AI 会议纪要",
    "MCP Server",
    "会议实时转写",
    "说话人分离",
    "声纹识别",
    "会议双语翻译",
    "AI Agent 会议",
    "meeting minutes API",
  ],
  openGraph: {
    type: "website",
    locale: "zh_CN",
    url: "https://agent-meeting.steplan.ai",
    siteName: "AgentMeet",
    title: "AgentMeet — 给任何 AI Agent 装上实时会议耳朵",
    description:
      "标准 MCP 协议 + REST API，让任何 AI Agent 立刻拥有实时会议录音、双语逐字稿、声纹说话人分离与结构化纪要能力。",
  },
  twitter: {
    card: "summary_large_image",
    title: "AgentMeet — Agent-Native 会议基础设施",
    description: "一段 MCP 配置，让 Agent 真正听懂会议。",
  },
  robots: { index: true, follow: true },
  icons: {
    icon: [{ url: "/brand/logo/steplan-favicon.svg", type: "image/svg+xml" }],
    shortcut: ["/brand/logo/steplan-favicon.svg"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-void text-bone antialiased">{children}</body>
    </html>
  );
}
