# AgentMeet

[简体中文](./README.md) | **English**

**Give any AI agent real-time meeting ears** — agent-native infrastructure for live meeting transcripts and minutes.

🔗 **Live demo: <https://agent-meeting.steplan.ai/en>** (English) · [简体中文](https://agent-meeting.steplan.ai)
📖 Docs: <https://agent-meeting.steplan.ai/en/docs> · MCP endpoint: `https://agent-meeting.steplan.ai/api/mcp`

## Features

1. **Standard Streamable HTTP MCP server (`/api/mcp`)**
   - Works with Cursor, Claude Desktop, Dify, Coze and any MCP-capable agent
   - Auth: `Authorization: Bearer am_live_...`
   - Six built-in tools: `meeting_start`, `meeting_get_transcript`, `meeting_list`, `meeting_rename_speaker`, `meeting_generate_minutes`, `meeting_stop`
   - MCP Apps support: renders an interactive recording card right in the conversation
2. **Login-free live recorder (`/live/[token]`)**
   - After an agent starts a meeting it gets a shareable link; the user opens it and records immediately
   - **Microphone only** or **mixed capture (mic + browser tab / system audio)** so both sides of an online call are recorded even with headphones on
   - IndexedDB resumable upload queue, automatic pause-based segmentation, real-time async bilingual translation, a pure-TypeScript 36-dimension voiceprint for speaker clustering / merging, structured AI minutes and Markdown export
3. **REST API v1 (`/api/v1/meetings/*`) + HMAC-SHA256 webhooks**
   - Real-time callbacks for `segment.created`, `meeting.ended` and `minutes.ready`
4. **Bilingual (Chinese / English)**
   - The website, console, recorder, API error messages, MCP tool descriptions and the MCP card all support both languages
   - Chinese is the default (`/`), English lives at `/en`; API / MCP switch with `?lang=en` or the `x-locale: en` header

## Quick start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (see .env.example)
cp .env.example .env.local

# 3. Run database migrations (PostgreSQL / Neon)
npm run db:migrate

# 4. Start the dev server (http://localhost:3200)
npm run dev
```

## MCP configuration example

```json
{
  "mcpServers": {
    "agent-meet": {
      "url": "https://agent-meeting.steplan.ai/api/mcp?lang=en",
      "headers": {
        "Authorization": "Bearer am_live_your_api_key"
      }
    }
  }
}
```

[Sign up on the demo site](https://agent-meeting.steplan.ai/en/register) to get an API key. When self-hosting, replace the `url` with `http://localhost:3200/api/mcp`. Drop `?lang=en` to get Chinese responses.

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · PostgreSQL (Drizzle ORM) · DeepSeek (ASR / translation / minutes) · Deployed on Vercel

## About Steplan

AgentMeet is built by **[Steplan](https://steplan.ai)**.

> Send only what matters.

Steplan is an AI team rooted on the front line of traditional manufacturing in Shunde, Foshan, China, and a team that rebuilds foreign trade with AI: we run our own export business and several B2B export websites, while building AI products and AI training for foreign trade, and offering FDE (Forward Deployed Engineer) on-site AI deployment for traditional industrial and trading companies. AgentMeet grew out of our own client communication: export negotiations and cross-language meetings call for infrastructure that lets an agent listen in directly.

| Product | Website | In one line |
|---|---|---|
| AgentMeet | [agent-meeting.steplan.ai](https://agent-meeting.steplan.ai/en) | Real-time meeting ears for any AI agent (this project) |
| sohobot | [sohobot.cc](https://sohobot.cc) | A team of AI agents that finds customers for you |
| Step 1 | [s1.steplan.io](https://s1.steplan.io) | AI customer service for export sites — one line of code, free to use |

Website: <https://steplan.ai>

## License

[MIT](./LICENSE) © LIYANG (Steplan)
