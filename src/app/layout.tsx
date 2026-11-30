import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AgentMeet — 给任何 AI Agent 装上实时会议耳朵",
  description:
    "开放的 Agent-Native 实时会议纪要 SaaS：支持标准 MCP 协议与 REST API，一键双路混录、实时双语翻译、声纹说话人分离与 AI 结构化纪要。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">{children}</body>
    </html>
  );
}
