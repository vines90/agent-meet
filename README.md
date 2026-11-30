# AgentMeet

**给任何 AI Agent 装上实时会议耳朵** — 独立可商业化的 Agent-Native 实时会议纪要 SaaS。

## 核心特性

1. **标准 Streamable HTTP MCP Server (`/api/mcp`)**
   - 兼容 Cursor、Claude Desktop、Dify、Coze 及任意支持 MCP 的 Agent
   - 认证：`Authorization: Bearer am_live_...`
   - 内置 6 个标准 Tool：`meeting_start`、`meeting_get_transcript`、`meeting_list`、`meeting_rename_speaker`、`meeting_generate_minutes`、`meeting_stop`
2. **免登录实时录音页 (`/live/[token]`)**
   - Agent 发起会议后返回免登录链接，用户打开即可录音
   - 支持 **纯麦克风** 与 **双路混录（麦克风 + 浏览器标签页/系统音频）**，戴耳机开线上会也能完整录制双端声音
   - IndexedDB 弱网续传队列 + 停顿自动切段 + 实时双语异步翻译 + 纯 TypeScript 36 维声纹说话人聚类/合并 + 结构化 AI 纪要 + Markdown 导出
3. **REST API v1 (`/api/v1/meetings/*`) + HMAC-SHA256 Webhooks**
   - 支持 `segment.created`、`meeting.ended`、`minutes.ready` 事件实时回调

## 快速启动

```bash
# 1. 安装依赖
npm install

# 2. 配置环境变量（参考 .env.example）
cp .env.example .env.local

# 3. 执行数据库迁移（PostgreSQL / Neon）
npm run db:migrate

# 4. 启动本地开发服务器
npm run dev
```

## MCP 接入配置示例

```json
{
  "mcpServers": {
    "agent-meet": {
      "url": "http://localhost:3000/api/mcp",
      "headers": {
        "Authorization": "Bearer am_live_your_api_key"
      }
    }
  }
}
```
