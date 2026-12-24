<div align="center">

# AgentMeet

**Give any AI Agent real-time meeting ears — without inviting an awkward bot into your call.**

Open-source, agent-native real-time meeting infrastructure: **Streamable HTTP MCP Server + MCP Apps interactive card + REST API v1 + Webhooks**, with dual-channel browser recording, real-time multilingual translation, pure TypeScript speaker diarization, and structured AI minutes.

<p>
  <a href="https://agent-meeting.steplan.ai/en"><img src="https://img.shields.io/badge/Live_Demo-agent--meeting.steplan.ai-111827?style=for-the-badge" alt="Live Demo" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/MCP-Streamable_HTTP_%2B_Apps-10b981?style=for-the-badge" alt="MCP" />
  <img src="https://img.shields.io/badge/TypeScript-Next.js_16-3178c6?style=for-the-badge" alt="TypeScript" />
</p>

<p>
  <strong>English</strong> · <a href="./README_CN.md">简体中文</a>
</p>

</div>

---

## Why AgentMeet?

Most AI meeting tools either **send an awkward recording bot** into Zoom/Teams/Meet, or trap your transcripts inside a closed SaaS dashboard where your own AI agents cannot read or act on them.

**AgentMeet flips the model:**

1. Tell your AI agent (Claude, Cursor, Windsurf, Dify, Coze, OpenClaw, or any MCP client): *"Start a meeting for me."*
2. AgentMeet creates a session and returns a **zero-login recorder link** (`/live/[token]`) — or renders an **interactive MCP Apps recording card** directly inside the chat.
3. Open the link and record using **microphone** or **dual-channel mix (mic + browser tab/system audio)** — works with Zoom, Google Meet, Teams, Discord, Tencent Meeting, and Feishu, **even while wearing headphones**.
4. Your agent reads the live bilingual transcript mid-meeting (`meeting_get_transcript`), renames/merges speakers, generates structured AI minutes (`meeting_generate_minutes`), and pushes action items straight into your workflow.

| Capability | Traditional Meeting Bots | AgentMeet |
| :--- | :--- | :--- |
| **Joins call as an awkward bot?** | Yes (visible to everyone) | **No** — zero-login browser capture |
| **Works with any meeting app?** | Zoom / Meet / Teams only | **Any app** (dual-channel mic + tab/system audio) |
| **Works with headphones?** | N/A | **Yes** — mixes local mic & remote audio |
| **Agent-native protocol** | Closed SaaS / proprietary API | **Standard Streamable HTTP MCP + MCP Apps UI** |
| **Speaker diarization stack** | Heavy Python / PyTorch / GPU | **Pure TypeScript** 36-dim voiceprint clustering |
| **Live translation** | Paid add-on or post-meeting | **Real-time** (`auto` ZH↔EN, ES, AR, JA, DE, FR) |
| **Self-hosting & License** | Closed-source | **MIT Open Source** (Next.js + PostgreSQL) |

---

## Architecture

```mermaid
flowchart LR
    Agent["AI Agent<br/>(Claude / Cursor / Dify / Coze)"] -- "Streamable HTTP MCP<br/>/api/mcp" --> Server["AgentMeet Server<br/>(Next.js 16 + TypeScript)"]
    Server -- "liveUrl / MCP Apps Card" --> Browser["Zero-Login Recorder<br/>/live/[token]"]
    Browser -- "Dual-Channel PCM Audio<br/>(Mic + Tab/System)<br/>+ IndexedDB Offline Queue" --> Server
    Server -- "36-dim TS Voiceprint<br/>Diarization" --> DB[("PostgreSQL<br/>(Drizzle ORM)")]
    Server -- "Fast ASR, Live Translation<br/>& Structured Minutes" --> LLM["DeepSeek API"]
    Server -- "HMAC-SHA256 Webhooks<br/>segment.created / meeting.ended / minutes.ready" --> Hook["Your Backend /<br/>Automation"]
```

---

## Core Features

- **Standard Streamable HTTP MCP Server (`/api/mcp`) + MCP Apps UI**
  - Bearer token authentication (`Authorization: Bearer am_live_...`)
  - Bilingual tool descriptions and minutes (`?lang=en` / `?lang=zh` or `x-locale` header)
  - Supports **MCP Apps** (`@modelcontextprotocol/ext-apps`) to render an inline interactive recorder card inside compatible hosts
- **Zero-Login Live Recorder (`/live/[token]`)**
  - **Dual-channel mixing**: captures local microphone + browser tab/system audio via Web Audio + PCM AudioWorklet
  - **Weak-network resilience**: IndexedDB persistent upload queue + automatic pause-based segmentation
  - **Live multilingual translation**: auto ZH↔EN or target `zh`, `en`, `es`, `ar`, `ja`, `de`, `fr`
  - **Pure TypeScript 36-dim voiceprint diarization**: cluster, rename, and merge speakers with synced centroids — zero Python runtime required
  - **Structured AI minutes**: summary, key decisions, action items, customer needs, risks, next steps, and one-click Markdown export
- **REST API v1 (`/api/v1/meetings/*`) + HMAC-SHA256 Webhooks**
  - Programmatic meeting lifecycle control and real-time event callbacks (`segment.created`, `meeting.ended`, `minutes.ready`)

---

## Quick Start (Hosted — 30 Seconds)

Want to try it without setting up a database? Use the hosted instance at **[agent-meeting.steplan.ai](https://agent-meeting.steplan.ai/en)**:

1. Sign up and create an API key (`am_live_...`) in the console.
2. Add AgentMeet to your MCP client (Claude Desktop, Cursor, Windsurf, etc.):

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

3. Ask your agent: *"Start a meeting called Weekly Sync and give me the recording link."*

---

## MCP Tools Reference

| Tool | Description |
| :--- | :--- |
| `meeting_start` | Create a live meeting and return a zero-login `liveUrl` (plus interactive MCP Apps card). Supports `title`, `translateEnabled`, and `targetLang` (`auto`, `zh`, `en`, `es`, `ar`, `ja`, `de`, `fr`). |
| `meeting_get_transcript` | Fetch the live transcript (timestamps, speakers, original text & translation). Supports incremental polling via `sinceSeq`. |
| `meeting_list` | List recent workspace meetings with status, duration, segment count, `liveUrl`, and minutes status. |
| `meeting_rename_speaker` | Rename a speaker (e.g. `Speaker 1` → `David`). Automatically merges speakers and syncs voiceprint centroids if the target name exists. |
| `meeting_generate_minutes` | Generate structured AI minutes (summary, decisions, action items, customer needs, risks, next steps). |
| `meeting_stop` | End an active meeting, finalize duration, and trigger the `meeting.ended` webhook. |

---

## REST API v1 & Webhooks

Authenticate with `Authorization: Bearer am_live_your_api_key`:

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/v1/meetings` | Create a new meeting & return `liveUrl` |
| `GET` | `/api/v1/meetings` | List meetings |
| `GET` | `/api/v1/meetings/:id` | Get meeting metadata |
| `GET` | `/api/v1/meetings/:id/transcript` | Fetch live transcript (`?sinceSeq=0`) |
| `POST` | `/api/v1/meetings/:id/minutes` | Generate structured AI minutes |
| `POST` | `/api/v1/meetings/:id/stop` | Stop meeting & emit `meeting.ended` |

**Webhook events** (signed with HMAC-SHA256):
- `segment.created` — fired as each transcribed segment lands
- `meeting.ended` — fired when a meeting stops
- `minutes.ready` — fired when structured minutes finish generating

---

## Self-Hosting

### Option 1: Docker Compose (Recommended)

```bash
git clone https://github.com/vines90/agent-meet.git
cd agent-meet
cp .env.example .env.local
# Edit .env.local and set DEEPSEEK_API_KEY and APP_SECRET

docker compose up -d --build
```

AgentMeet runs database migrations automatically and starts at `http://localhost:3200`.

### Option 2: Local Development (Node.js 22+ & PostgreSQL)

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env.local
# Fill in DATABASE_URL, APP_SECRET, APP_URL, and DEEPSEEK_API_KEY

# 3. Run database migrations (local PostgreSQL or Neon)
npm run db:migrate

# 4. Start dev server on http://localhost:3200
npm run dev
```

Connect your local MCP client to `http://localhost:3200/api/mcp`:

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

### Environment Variables

| Variable | Required | Description |
| :--- | :--- | :--- |
| `DATABASE_URL` | Yes | PostgreSQL connection string (local Postgres or Neon) |
| `APP_SECRET` | Yes | Random string (≥32 chars) used for JWT signing |
| `APP_URL` | Yes | Public base URL for generated `liveUrl` links (e.g. `http://localhost:3200`) |
| `DEEPSEEK_API_KEY` | Yes | API key for ASR, live translation, and AI minutes |
| `DEEPSEEK_BASE_URL` | No | Defaults to `https://api.deepseek.com` |
| `DEEPSEEK_MODEL_FLASH` | No | Defaults to `deepseek-flash` |

---

## Tech Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · PostgreSQL (Drizzle ORM) · `@modelcontextprotocol/ext-apps` · DeepSeek (ASR / translation / minutes) · Deployed on Vercel

---

## About Steplan

AgentMeet is built by **[Steplan](https://steplan.ai)**.

> Send only what matters.

Steplan is an AI team rooted on the front line of traditional manufacturing in Shunde, Foshan, China, and a team that rebuilds foreign trade with AI: we run our own export business and several B2B export websites, while building AI products and AI training for foreign trade, and offering FDE (Forward Deployed Engineer) on-site AI deployment for traditional industrial and trading companies. AgentMeet grew out of our own client communication: export negotiations and cross-language meetings call for infrastructure that lets an agent listen in directly.

| Product | Website | In one line |
|---|---|---|
| AgentMeet | [agent-meeting.steplan.ai](https://agent-meeting.steplan.ai/en) | Real-time meeting ears for any AI agent (this project) |
| MFGfacts | [mfgfacts.com](https://mfgfacts.com) | Direct directory & open B2B fact index of Chinese manufacturers on their own websites |
| sohobot | [sohobot.cc](https://sohobot.cc) | A team of AI agents that finds customers for you |
| Step 1 | [s1.steplan.io](https://s1.steplan.io) | AI customer service for export sites — one line of code, free to use |

Website: <https://steplan.ai>

---

## License

[MIT](./LICENSE) © LIYANG (Steplan)
