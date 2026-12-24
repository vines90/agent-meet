<div align="center">

# AgentMeet

**给任何 AI Agent 装上实时会议耳朵 — 无需往会议室拉尴尬的 Bot。**

开源、Agent-Native 的实时会议基础设施：**标准 Streamable HTTP MCP Server + MCP Apps 交互卡片 + REST API v1 + Webhooks**，内置戴耳机可用的双路混录、实时多语翻译、纯 TypeScript 36 维声纹说话人聚类与结构化 AI 纪要。

<p>
  <a href="https://agent-meeting.steplan.ai"><img src="https://img.shields.io/badge/在线体验-agent--meeting.steplan.ai-111827?style=for-the-badge" alt="在线体验" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/MCP-Streamable_HTTP_%2B_Apps-10b981?style=for-the-badge" alt="MCP" />
  <img src="https://img.shields.io/badge/TypeScript-Next.js_16-3178c6?style=for-the-badge" alt="TypeScript" />
</p>

<p>
  <a href="./README.md">English</a> · <strong>简体中文</strong>
</p>

</div>

---

## 为什么做 AgentMeet？

市面上的 AI 会议工具大多有两个痛点：要么需要**拉一个显眼的第三方 Bot 进会议室**（在客户/团队会议里非常尴尬），要么把逐字稿**锁死在独立 SaaS 里**，你自己的 AI Agent 根本读不到、用不上。

**AgentMeet 换了一种方式：**

1. 直接对你的 AI Agent（Claude、Cursor、Windsurf、Dify、Coze、OpenClaw 等）说：「帮我开一场会」。
2. AgentMeet 创建会议并返回**免登录录音链接**（`/live/[token]`）——在支持 MCP Apps 的客户端里，还会直接在对话流里渲染**可交互录音卡片**。
3. 打开链接即可录制：**纯麦克风**或**双路混录（麦克风 + 浏览器标签页/系统音频）**，腾讯会议、飞书、Zoom、Google Meet、Teams、Discord 全平台通吃，**戴耳机也能录全双端声音**。
4. 会议进行中，你的 Agent 随时可读取实时双语逐字稿（`meeting_get_transcript`）、给说话人改名/合并、生成结构化纪要（`meeting_generate_minutes`），直接把待办推送到你的业务工作流。

| 能力对比 | 传统会议 Bot 工具 | AgentMeet |
| :--- | :--- | :--- |
| **需要拉机器人进会吗？** | 需要（参会者都能看到） | **不需要** — 免登录网页无感采集 |
| **支持的会议软件** | 仅限 Zoom / Meet / Teams | **全平台通吃**（双路混录麦克风 + 系统/标签页音频） |
| **戴耳机能录到对方吗？** | 不适用 | **支持** — 浏览器端实时双路混音 |
| **Agent 原生协议** | 封闭 SaaS / 私有接口 | **标准 Streamable HTTP MCP + MCP Apps 卡片** |
| **说话人分离技术栈** | 重度依赖 Python / PyTorch / GPU | **纯 TypeScript** 36 维声纹聚类与质心合并 |
| **实时多语翻译** | 付费增值或会后离线 | **会中实时翻译**（中英自动互译及多语种） |
| **私有化部署与协议** | 闭源 | **MIT 开源**（Next.js + PostgreSQL） |

---

## 系统架构

```mermaid
flowchart LR
    Agent["AI Agent<br/>(Claude / Cursor / Dify / Coze)"] -- "Streamable HTTP MCP<br/>/api/mcp" --> Server["AgentMeet 服务端<br/>(Next.js 16 + TypeScript)"]
    Server -- "liveUrl / MCP Apps 交互卡片" --> Browser["免登录录音页<br/>/live/[token]"]
    Browser -- "双路混录 PCM 音频<br/>(麦克风 + 标签页/系统)<br/>+ IndexedDB 弱网续传队列" --> Server
    Server -- "纯 TS 36 维声纹聚类" --> DB[("PostgreSQL<br/>(Drizzle ORM)")]
    Server -- "高速转写、实时翻译<br/>与结构化 AI 纪要" --> LLM["DeepSeek API"]
    Server -- "HMAC-SHA256 Webhooks<br/>segment.created / meeting.ended / minutes.ready" --> Hook["业务后端 /<br/>自动化工作流"]
```

---

## 核心特性

- **标准 Streamable HTTP MCP Server (`/api/mcp`) + MCP Apps 卡片**
  - Bearer Token 认证（`Authorization: Bearer am_live_...`）
  - 工具描述与纪要输出支持中英文自适应（`?lang=zh` / `?lang=en` 或 `x-locale`）
  - 内置 **MCP Apps**（`@modelcontextprotocol/ext-apps`），在支持的宿主中直接渲染交互式录音卡片
- **免登录实时录音页 (`/live/[token]`)**
  - **双路混录**：基于 Web Audio + PCM `AudioWorklet` 混合麦克风与标签页/系统音频，戴耳机开线上会也能完整录制双端声音
  - **弱网续传**：IndexedDB 持久化上传队列 + 停顿自动切段，断网重连不丢段
  - **实时多语异步翻译**：支持 `auto`（中英自动互译）及 `zh`、`en`、`es`、`ar`、`ja`、`de`、`fr`
  - **纯 TypeScript 36 维声纹说话人聚类**：零 Python 依赖，支持改名及同名自动合并声纹质心
  - **结构化 AI 纪要**：自动提取摘要、关键决议、待办行动项、客户诉求、风险与下一步建议，支持 Markdown 导出
- **REST API v1 (`/api/v1/meetings/*`) + HMAC-SHA256 Webhooks**
  - 支持 `segment.created`、`meeting.ended`、`minutes.ready` 事件实时回调

---

## 30 秒快速体验（在线版）

不想先折腾数据库？直接体验托管版 **[agent-meeting.steplan.ai](https://agent-meeting.steplan.ai)**：

1. 注册账号并在控制台创建一个 API Key（`am_live_...`）。
2. 将以下配置加入你的 MCP 客户端（Claude Desktop、Cursor、Windsurf 等）：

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

3. 直接对 Agent 说：「帮我发起一场名为『产品周会』的会议，把录音链接发给我。」

---

## MCP 工具列表

| 工具名 | 说明 |
| :--- | :--- |
| `meeting_start` | 创建实时会议并返回免登录录音链接 `liveUrl`（支持 MCP Apps 卡片）。可选 `title`、`translateEnabled`、`targetLang`。 |
| `meeting_get_transcript` | 实时读取逐字稿（含时间戳、说话人、原文和实时译文），支持通过 `sinceSeq` 增量拉取。 |
| `meeting_list` | 列出工作区最近的会议记录（状态、时长、段落数、录音链接、是否已生成纪要）。 |
| `meeting_rename_speaker` | 修改说话人名称（如「说话人1」→「张总」），若目标名已存在则自动合并并同步声纹质心。 |
| `meeting_generate_minutes` | 基于逐字稿生成结构化会议纪要（摘要、关键决议、行动项、客户诉求、风险与下一步）。 |
| `meeting_stop` | 结束正在进行的会议，汇总时长并触发 `meeting.ended` Webhook。 |

---

## REST API v1 与 Webhooks

使用 `Authorization: Bearer am_live_your_api_key` 进行认证：

| 方法 | 路径 | 说明 |
| :--- | :--- | :--- |
| `POST` | `/api/v1/meetings` | 创建新会议并返回 `liveUrl` |
| `GET` | `/api/v1/meetings` | 查询会议列表 |
| `GET` | `/api/v1/meetings/:id` | 获取会议详情 |
| `GET` | `/api/v1/meetings/:id/transcript` | 读取实时逐字稿（支持 `?sinceSeq=0`） |
| `POST` | `/api/v1/meetings/:id/minutes` | 生成结构化 AI 纪要 |
| `POST` | `/api/v1/meetings/:id/stop` | 结束会议并触发 `meeting.ended` |

**Webhook 事件**（HMAC-SHA256 签名校验）：
- `segment.created` — 新转写片段落库时触发
- `meeting.ended` — 会议结束时触发
- `minutes.ready` — AI 纪要生成完成时触发

---

## 私有化部署

### 方式一：Docker Compose 一键启动（推荐）

```bash
git clone https://github.com/vines90/agent-meet.git
cd agent-meet
cp .env.example .env.local
# 编辑 .env.local，填入 DEEPSEEK_API_KEY 与 APP_SECRET

docker compose up -d --build
```

容器启动后会自动执行数据库迁移，并监听 `http://localhost:3200`。

### 方式二：本地开发启动（Node.js 22+ & PostgreSQL）

```bash
# 1. 安装依赖
npm install

# 2. 配置环境变量
cp .env.example .env.local
# 填入 DATABASE_URL、APP_SECRET、APP_URL、DEEPSEEK_API_KEY

# 3. 执行数据库迁移（本地 PostgreSQL 或 Neon）
npm run db:migrate

# 4. 启动本地开发服务器（默认端口 3200）
npm run dev
```

本地 MCP 客户端接入配置：

```json
{
  "mcpServers": {
    "agent-meet": {
      "url": "http://localhost:3200/api/mcp",
      "headers": {
        "Authorization": "Bearer am_live_your_api_key"
      }
    }
  }
}
```

### 环境变量说明

| 变量名 | 是否必填 | 说明 |
| :--- | :--- | :--- |
| `DATABASE_URL` | 是 | PostgreSQL 连接串（本地 Postgres 或 Neon） |
| `APP_SECRET` | 是 | JWT 签名密钥（建议 ≥ 32 位随机字符） |
| `APP_URL` | 是 | 对外可访问的站点地址，用于拼装 `liveUrl`（如 `http://localhost:3200`） |
| `DEEPSEEK_API_KEY` | 是 | DeepSeek API Key，用于 ASR、实时翻译与 AI 纪要 |
| `DEEPSEEK_BASE_URL` | 否 | 默认 `https://api.deepseek.com` |
| `DEEPSEEK_MODEL_FLASH` | 否 | 默认 `deepseek-flash` |

---

## 技术栈

Next.js 16（App Router）· React 19 · TypeScript · Tailwind CSS 4 · PostgreSQL（Drizzle ORM）· `@modelcontextprotocol/ext-apps` · DeepSeek（ASR / 翻译 / 纪要）· 部署于 Vercel

---

## 关于阶梯计划

AgentMeet 由 **[阶梯计划（Steplan）](https://steplan.ai)** 出品。

> 只带最核心的，去最远的地方。

阶梯计划是一支扎根佛山顺德传统制造业一线的 AI 团队，也是「一支用 AI 重做外贸的团队」：自己经营外贸业务、运营多家 B2B 外贸独立站，同时做 AI 外贸产品、AI 外贸培训，以及面向传统工贸企业的 FDE（Forward Deployed Engineer，驻场 AI 落地工程）。AgentMeet 来自我们自己的客户沟通场景：外贸谈判、跨语言会议，需要一个能让 Agent 直接「听会」的基础设施。

| 产品 | 网址 | 一句话 |
|---|---|---|
| AgentMeet | [agent-meeting.steplan.ai](https://agent-meeting.steplan.ai) | 给任何 AI Agent 装上实时会议耳朵（本项目） |
| MFGfacts | [mfgfacts.com](https://mfgfacts.com) | 中国出口工厂独立站直连目录与开放 B2B 事实库 |
| sohobot | [sohobot.cc](https://sohobot.cc) | 一支 AI 智能体团队，帮你找客户 |
| Step 1 | [s1.steplan.io](https://s1.steplan.io) | 外贸 AI 客服，一行代码嵌入独立站，免费用 |

官网：<https://steplan.ai>

---

## 许可证

[MIT](./LICENSE) © LIYANG (Steplan)
