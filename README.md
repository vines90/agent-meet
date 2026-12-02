# AgentMeet

**简体中文** | [English](./README.en.md)

**给任何 AI Agent 装上实时会议耳朵** — Agent-Native 实时会议纪要基础设施。

🔗 **在线体验：<https://agent-meeting.steplan.ai>**（中文）· [English](https://agent-meeting.steplan.ai/en)
📖 文档：<https://agent-meeting.steplan.ai/docs> · MCP 端点：`https://agent-meeting.steplan.ai/api/mcp`

## 核心特性

1. **标准 Streamable HTTP MCP Server (`/api/mcp`)**
   - 兼容 Cursor、Claude Desktop、Dify、Coze 及任意支持 MCP 的 Agent
   - 认证：`Authorization: Bearer am_live_...`
   - 内置 6 个标准 Tool：`meeting_start`、`meeting_get_transcript`、`meeting_list`、`meeting_rename_speaker`、`meeting_generate_minutes`、`meeting_stop`
   - 支持 MCP Apps：在对话流中直接渲染可交互的录音卡片
2. **免登录实时录音页 (`/live/[token]`)**
   - Agent 发起会议后返回免登录链接，用户打开即可录音
   - 支持 **纯麦克风** 与 **双路混录（麦克风 + 浏览器标签页/系统音频）**，戴耳机开线上会也能完整录制双端声音
   - IndexedDB 弱网续传队列 + 停顿自动切段 + 实时双语异步翻译 + 纯 TypeScript 36 维声纹说话人聚类/合并 + 结构化 AI 纪要 + Markdown 导出
3. **REST API v1 (`/api/v1/meetings/*`) + HMAC-SHA256 Webhooks**
   - 支持 `segment.created`、`meeting.ended`、`minutes.ready` 事件实时回调
4. **中英双语**
   - 网站、控制台、录音页、API 错误信息、MCP 工具描述与 MCP 卡片均支持中文 / English
   - 中文为默认语言（`/`），英文位于 `/en`；API / MCP 通过 `?lang=en` 或请求头 `x-locale: en` 切换

## 快速启动

```bash
# 1. 安装依赖
npm install

# 2. 配置环境变量（参考 .env.example）
cp .env.example .env.local

# 3. 执行数据库迁移（PostgreSQL / Neon）
npm run db:migrate

# 4. 启动本地开发服务器（http://localhost:3200）
npm run dev
```

## MCP 接入配置示例

```json
{
  "mcpServers": {
    "agent-meet": {
      "url": "https://agent-meeting.steplan.ai/api/mcp",
      "headers": {
        "Authorization": "Bearer am_live_your_api_key"
      }
    }
  }
}
```

在[在线体验站](https://agent-meeting.steplan.ai/register)注册即可获得 API Key；自部署时把 `url` 换成 `http://localhost:3200/api/mcp`。需要英文返回时在 URL 后追加 `?lang=en`。

## 技术栈

Next.js 16（App Router）· React 19 · TypeScript · Tailwind CSS 4 · PostgreSQL（Drizzle ORM）· DeepSeek（ASR / 翻译 / 纪要）· 部署于 Vercel

## 关于阶梯计划

AgentMeet 由 **[阶梯计划（Steplan）](https://steplan.ai)** 出品。

> 只带最核心的，去最远的地方。

阶梯计划是一支扎根佛山顺德传统制造业一线的 AI 团队，也是「一支用 AI 重做外贸的团队」：自己经营外贸业务、运营多家 B2B 外贸独立站，同时做 AI 外贸产品、AI 外贸培训，以及面向传统工贸企业的 FDE（Forward Deployed Engineer，驻场 AI 落地工程）。AgentMeet 来自我们自己的客户沟通场景：外贸谈判、跨语言会议，需要一个能让 Agent 直接「听会」的基础设施。

| 产品 | 网址 | 一句话 |
|---|---|---|
| AgentMeet | [agent-meeting.steplan.ai](https://agent-meeting.steplan.ai) | 给任何 AI Agent 装上实时会议耳朵（本项目） |
| sohobot | [sohobot.cc](https://sohobot.cc) | 一支 AI 智能体团队，帮你找客户 |
| Step 1 | [s1.steplan.io](https://s1.steplan.io) | 外贸 AI 客服，一行代码嵌入独立站，免费用 |

官网：<https://steplan.ai>

## 许可证

[MIT](./LICENSE) © LIYANG (Steplan)
