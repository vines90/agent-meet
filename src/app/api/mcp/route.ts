import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { authenticateApiKey, getAppUrl } from "@/lib/auth";
import * as meetingsSvc from "@/lib/meetings";
import { RECORDER_APP_HTML, renderRecorderHtml } from "@/lib/mcp-app-view";
import { AppError, errorText, localizeError } from "@/lib/i18n/errors";
import { requestLocale } from "@/lib/i18n/request";
import type { Locale } from "@/lib/i18n/config";

export const maxDuration = 120;

const SERVER_INFO = {
  name: "agent-meet",
  version: "0.1.0",
};

/** MCP Apps：卡片视图资源 URI 与 MIME 类型 */
const UI_RESOURCE_URI = "ui://agent-meet/recorder.html";
const UI_RESOURCE_MIME = "text/html;profile=mcp-app";
const UI_META = { ui: { resourceUri: UI_RESOURCE_URI } };

/** 需要以卡片形式渲染的 tool（MCP Apps 宿主会据此加载对应的 ui:// 资源） */
const APP_TOOLS = new Set([
  "meeting_start",
  "meeting_get_transcript",
  "meeting_list",
  "meeting_generate_minutes",
  "meeting_stop",
]);

type ToolText = { zh: string; en: string };
const T = (zh: string, en: string): ToolText => ({ zh, en });

const TOOL_DEFS = [
  {
    name: "meeting_start",
    description: T(
      "创建一场新的实时会议记录，并返回免登录的独立录音链接 liveUrl。把 liveUrl 发给用户打开即可开始麦克风或双路混录，开启实时双语翻译与声纹说话人分离。支持 MCP Apps 的客户端会在对话流中直接渲染可交互录音卡片。",
      "Create a new live meeting record and return a login-free recorder link `liveUrl`. Send liveUrl to the user to start recording from the microphone or mixed mic + tab audio, with real-time bilingual translation and voiceprint-based speaker diarization. MCP Apps-capable clients render an interactive recording card right in the conversation.",
    ),
    ui: true,
    props: {
      title: { type: "string", description: T("会议标题（可选）", "Meeting title (optional)") },
      translateEnabled: {
        type: "boolean",
        description: T("是否开启实时翻译，默认 true", "Enable live translation (default true)"),
      },
      targetLang: {
        type: "string",
        enum: ["auto", "zh", "en", "es", "ar", "ja", "de", "fr"],
        description: T(
          "翻译目标语言：auto 为中英自动互译",
          "Translation target language: auto translates between Chinese and English automatically",
        ),
      },
    },
  },
  {
    name: "meeting_get_transcript",
    description: T(
      "实时读取会议逐字稿（含时间戳、说话人、原文和实时译文），支持在会议进行中随时读取最新内容进行分析与建议。不传 meetingId 时默认读取当前正在录音的会议（或最近一场会议）。",
      "Read the live meeting transcript (timestamps, speakers, source text and real-time translation). You can read the latest content at any time during the meeting for analysis and suggestions. Without meetingId, reads the meeting currently recording (or the most recent one).",
    ),
    ui: true,
    props: {
      meetingId: {
        type: "string",
        description: T(
          "会议 ID（可选；不传则自动读取当前或最近一场会议）",
          "Meeting ID (optional; defaults to the current or most recent meeting)",
        ),
      },
      sinceSeq: {
        type: "number",
        description: T(
          "增量拉取：仅返回 seq 大于此值的新增片段（可选）",
          "Incremental fetch: only return segments with seq greater than this value (optional)",
        ),
      },
    },
  },
  {
    name: "meeting_list",
    description: T(
      "列出当前工作区最近的会议记录（包含状态、时长、段落数、免登录录音链接与是否已生成纪要）。",
      "List recent meetings in the current workspace (status, duration, segment count, login-free recorder link and whether minutes exist).",
    ),
    ui: true,
    props: {
      limit: { type: "number", description: T("返回条数，默认 10，最大 50", "Number of results (default 10, max 50)") },
    },
  },
  {
    name: "meeting_rename_speaker",
    description: T(
      "将会议中的说话人改名（如把「说话人1」改为「张总」），若目标名字已存在则自动合并并同步声纹质心。",
      'Rename a speaker in a meeting (e.g. "Speaker 1" → "David"). If the target name already exists, the two speakers are merged and voiceprint centroids are synced.',
    ),
    ui: false,
    required: ["from", "to"],
    props: {
      meetingId: {
        type: "string",
        description: T(
          "会议 ID（可选，不传则默认当前或最近一场会议）",
          "Meeting ID (optional; defaults to the current or most recent meeting)",
        ),
      },
      from: {
        type: "string",
        description: T("原说话人名称，如 说话人1", 'Current speaker name, e.g. "说话人1" or "Speaker 1"'),
      },
      to: {
        type: "string",
        description: T("新说话人名称，如 张总 / David", 'New speaker name, e.g. "David"'),
      },
    },
  },
  {
    name: "meeting_generate_minutes",
    description: T(
      "基于会议逐字稿生成结构化会议纪要（摘要、关键决议、待办行动项、客户诉求、风险与下一步建议）。",
      "Generate structured meeting minutes from the transcript (summary, key decisions, action items, customer needs, risks and next steps). Minutes are written in the language of the request (?lang= / x-locale).",
    ),
    ui: true,
    props: {
      meetingId: {
        type: "string",
        description: T(
          "会议 ID（可选，不传则默认当前或最近一场会议）",
          "Meeting ID (optional; defaults to the current or most recent meeting)",
        ),
      },
    },
  },
  {
    name: "meeting_stop",
    description: T(
      "结束一场正在进行的会议记录，汇总时长并触发 meeting.ended Webhook。",
      "End an ongoing meeting, finalize its duration and fire the meeting.ended webhook.",
    ),
    ui: true,
    props: {
      meetingId: {
        type: "string",
        description: T(
          "会议 ID（可选，不传则默认当前正在录音的会议）",
          "Meeting ID (optional; defaults to the meeting currently recording)",
        ),
      },
    },
  },
] as const;

const TOOL_NAMES = TOOL_DEFS.map((t) => t.name);

/** 递归把 { zh, en } 描述替换成目标语言 */
function localizeProps(props: Record<string, Record<string, unknown>>, lang: Locale) {
  return Object.fromEntries(
    Object.entries(props).map(([k, v]) => [
      k,
      { ...v, ...(v.description ? { description: (v.description as ToolText)[lang] } : {}) },
    ]),
  );
}

function buildTools(lang: Locale) {
  return TOOL_DEFS.map((t) => ({
    name: t.name,
    description: t.description[lang],
    ...(t.ui ? { _meta: UI_META } : {}),
    inputSchema: {
      type: "object",
      ...("required" in t ? { required: t.required } : {}),
      properties: localizeProps(t.props as unknown as Record<string, Record<string, unknown>>, lang),
    },
  }));
}

type JsonRpcReq = {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
};

let viewJsCache: string | null = null;

/** 内联视图脚本，避免宿主沙箱 CSP 阻断外部资源 */
async function buildAppHtml(lang: Locale): Promise<string> {
  if (!viewJsCache) {
    viewJsCache = await readFile(path.join(process.cwd(), "public", "mcp-app", "recorder-view.js"), "utf8");
  }
  return renderRecorderHtml(RECORDER_APP_HTML, viewJsCache, lang);
}

function rpcResult(id: string | number | null | undefined, result: unknown) {
  return NextResponse.json({ jsonrpc: "2.0", id: id ?? null, result });
}

function rpcError(id: string | number | null | undefined, code: number, message: string, status = 200) {
  return NextResponse.json({ jsonrpc: "2.0", id: id ?? null, error: { code, message } }, { status });
}

async function resolveMeetingId(workspaceId: string, provided?: unknown): Promise<string> {
  if (typeof provided === "string" && provided.trim()) return provided.trim();
  const list = await meetingsSvc.listMeetings(workspaceId, 10);
  const target = list.find((m) => m.status === "recording") ?? list[0];
  if (!target) throw new AppError("no_meetings");
  return target.id;
}

function fmtClock(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

type MeetingView = {
  meetingId?: string;
  id?: string;
  title?: string;
  status?: string;
  liveUrl?: string;
  durationMs?: number;
  segmentCount?: number;
  minutes?: { summary?: string; decisions?: string[]; actionItems?: { text: string; owner?: string; due?: string }[] } | null;
};

const FB = {
  zh: {
    meetingTitle: "会议记录",
    ended: "已结束",
    live: "进行中",
    segs: (n: number) => `${n} 段`,
    recorderPage: "录音页",
    listEmpty: "暂无会议记录。可先调用 `meeting_start` 创建。",
    recent: (n: number) => `最近 ${n} 场会议`,
    transcriptEmpty: "暂无逐字稿。打开录音链接开始录音后即可实时获取。",
    transcriptHead: (n: number) => `逐字稿（${n} 段）`,
    speaker: "说话人",
    colon: "：",
    summary: "摘要",
    decisions: "关键决议",
    actions: "待办行动项",
    tbd: "待定",
    stopped: "会议已结束，可通过 `meeting_generate_minutes` 生成纪要。",
    renamed: (n: unknown, a: string) => `✅ 已更新 ${n} 条记录，说话人别名为 \`${a}\`。`,
    hint: "把 liveUrl 发给用户打开即可零登录开始录音（支持麦克风及浏览器标签页双路混录），会议进行中可随时调用 meeting_get_transcript 读取实时内容。",
    dueL: "（",
    dueR: "）",
  },
  en: {
    meetingTitle: "Meeting",
    ended: "Ended",
    live: "In progress",
    segs: (n: number) => `${n} ${n === 1 ? "segment" : "segments"}`,
    recorderPage: "Recorder page",
    listEmpty: "No meetings yet. Call `meeting_start` to create one.",
    recent: (n: number) => `Latest ${n} ${n === 1 ? "meeting" : "meetings"}`,
    transcriptEmpty: "No transcript yet. Open the recorder link and start recording to get it live.",
    transcriptHead: (n: number) => `Transcript (${n} ${n === 1 ? "segment" : "segments"})`,
    speaker: "Speaker",
    colon: ": ",
    summary: "Summary",
    decisions: "Key decisions",
    actions: "Action items",
    tbd: "TBD",
    stopped: "Meeting ended. Use `meeting_generate_minutes` to generate minutes.",
    renamed: (n: unknown, a: string) => `✅ Updated ${n} records. Speaker aliases: \`${a}\`.`,
    hint: "Send liveUrl to the user to start recording with no login (microphone or mixed mic + browser-tab audio). While the meeting is running, call meeting_get_transcript at any time to read live content.",
    dueL: " (",
    dueR: ")",
  },
} as const;

/** 说话人内部标识为「说话人N」，英文输出显示为 Speaker N */
function speakerName(name: string | null | undefined, lang: Locale): string {
  const f = FB[lang];
  if (!name) return f.speaker;
  if (lang === "en") {
    const m = /^说话人\s*(\d+)$/.exec(name);
    if (m) return `Speaker ${m[1]}`;
  }
  return name;
}

/**
 * 文本降级：为不支持 MCP Apps 的客户端生成可读 Markdown 卡片，
 * 避免直接把原始 JSON 倒进对话流。
 */
function renderTextFallback(toolName: string, data: unknown, lang: Locale): string {
  const f = FB[lang];
  const d = (data ?? {}) as Record<string, unknown>;
  const meeting = (d.meeting ?? d) as MeetingView;

  const header = (m: MeetingView) => {
    const lines = [`### 🎙 ${m.title ?? f.meetingTitle}`];
    const bits = [m.status === "ended" ? f.ended : f.live, f.segs(m.segmentCount ?? 0), fmtClock(m.durationMs ?? 0)];
    lines.push(bits.join(" · "));
    if (m.liveUrl) lines.push(`▶ ${f.recorderPage}${f.colon}${m.liveUrl}`);
    return lines.join("\n");
  };

  if (toolName === "meeting_list") {
    const list = (d.meetings ?? []) as MeetingView[];
    if (list.length === 0) return f.listEmpty;
    const rows = list.map(
      (m, i) =>
        `${i + 1}. **${m.title ?? f.meetingTitle}** — ${m.status === "ended" ? f.ended : f.live} · ` +
        `${f.segs(m.segmentCount ?? 0)} · ${fmtClock(m.durationMs ?? 0)}` +
        (m.liveUrl ? `\n   ▶ ${m.liveUrl}` : ""),
    );
    return [`### 📋 ${f.recent(list.length)}`, ...rows].join("\n");
  }

  if (toolName === "meeting_get_transcript") {
    const segs = (d.segments ?? []) as {
      startMs: number;
      speaker?: string | null;
      text: string;
      translation?: string | null;
    }[];
    const out = [header(meeting)];
    if (segs.length === 0) {
      out.push(`\n_${f.transcriptEmpty}_`);
    } else {
      out.push(`\n**${f.transcriptHead(segs.length)}**`);
      for (const s of segs.slice(-20)) {
        out.push(`\n**[${fmtClock(s.startMs)}] ${speakerName(s.speaker, lang)}**${f.colon}${s.text}`);
        if (s.translation) out.push(`> ${s.translation}`);
      }
    }
    return out.join("\n");
  }

  if (toolName === "meeting_generate_minutes") {
    const m = (d.minutes ?? meeting.minutes) as MeetingView["minutes"];
    const out = [header(meeting)];
    if (m?.summary) out.push(`\n**${f.summary}**${f.colon}${m.summary}`);
    if (m?.decisions?.length) out.push(`\n**${f.decisions}**\n${m.decisions.map((x) => `- ${x}`).join("\n")}`);
    if (m?.actionItems?.length) {
      out.push(
        `\n**${f.actions}**\n${m.actionItems
          .map((a) => `- ${a.owner ?? f.tbd}${f.colon}${a.text}${a.due ? `${f.dueL}${a.due}${f.dueR}` : ""}`)
          .join("\n")}`,
      );
    }
    return out.join("\n");
  }

  if (toolName === "meeting_stop") {
    return `${header(meeting)}\n\n${f.stopped}`;
  }

  if (toolName === "meeting_start") {
    return `${header(meeting)}\n\n${f.hint}`;
  }

  if (toolName === "meeting_rename_speaker") {
    return f.renamed(d.updated ?? 0, JSON.stringify(d.aliases ?? {}));
  }

  return JSON.stringify(data, null, 2);
}

export async function GET(req: Request) {
  const base = getAppUrl(req);
  return NextResponse.json({
    name: SERVER_INFO.name,
    version: SERVER_INFO.version,
    protocol: "MCP Streamable HTTP (JSON-RPC 2.0)",
    endpoint: `${base}/api/mcp`,
    auth: "Authorization: Bearer am_live_...",
    languages: ["zh", "en"],
    languageHint: "Append ?lang=en or send header `x-locale: en` for English tool descriptions and responses.",
    tools: TOOL_NAMES,
  });
}

export async function POST(req: Request) {
  const lang = requestLocale(req);
  const auth = await authenticateApiKey(req);
  if (!auth) {
    return rpcError(null, -32001, errorText("mcp_unauthorized", lang), 401);
  }

  let body: JsonRpcReq;
  try {
    body = (await req.json()) as JsonRpcReq;
  } catch {
    return rpcError(null, -32700, errorText("mcp_invalid_json", lang), 400);
  }

  const { id, method, params = {} } = body;
  const appUrl = getAppUrl(req);

  if (method === "initialize") {
    return rpcResult(id, {
      protocolVersion: "2025-03-26",
      capabilities: {
        tools: {},
        // 声明支持 UI 资源（MCP Apps）：宿主据此加载 ui:// 卡片
        resources: { listChanged: false },
        extensions: { "io.modelcontextprotocol/ui": {} },
      },
      serverInfo: SERVER_INFO,
    });
  }

  if (method === "notifications/initialized" || method === "ping") {
    return rpcResult(id, {});
  }

  if (method === "tools/list") {
    return rpcResult(id, { tools: buildTools(lang) });
  }

  if (method === "resources/list") {
    return rpcResult(id, {
      resources: [
        {
          uri: UI_RESOURCE_URI,
          name: lang === "en" ? "AgentMeet recorder card" : "AgentMeet 录音卡片",
          description:
            lang === "en"
              ? "Shows meeting status, live transcript and minutes in the conversation, with a recorder entry point."
              : "在对话流中展示会议状态、实时逐字稿与纪要，并提供录音入口。",
          mimeType: UI_RESOURCE_MIME,
          _meta: {
            ui: {
              prefersBorder: true,
              csp: { connectDomains: [], resourceDomains: [] },
            },
          },
        },
      ],
    });
  }

  // 已废弃但仍被部分客户端探测的发现端点，返回空列表避免报错
  if (method === "resources/templates/list" || method === "prompts/list") {
    return rpcResult(id, method === "prompts/list" ? { prompts: [] } : { resourceTemplates: [] });
  }

  if (method === "resources/read") {
    const uri = String(params.uri ?? "");
    if (uri !== UI_RESOURCE_URI) {
      return rpcError(id, -32602, errorText("mcp_unknown_resource", lang, { uri }), 200);
    }
    const html = await buildAppHtml(lang);
    return rpcResult(id, {
      contents: [
        {
          uri: UI_RESOURCE_URI,
          mimeType: UI_RESOURCE_MIME,
          text: html,
          _meta: {
            ui: {
              prefersBorder: true,
              csp: { connectDomains: [], resourceDomains: [] },
            },
          },
        },
      ],
    });
  }

  if (method === "tools/call") {
    const toolName = String(params.name ?? "");
    const args = (params.arguments ?? {}) as Record<string, unknown>;

    try {
      let data: unknown;
      switch (toolName) {
        case "meeting_start": {
          const m = await meetingsSvc.createMeeting(auth.workspaceId, {
            title: typeof args.title === "string" ? args.title : undefined,
            translateEnabled: typeof args.translateEnabled === "boolean" ? args.translateEnabled : true,
            targetLang: typeof args.targetLang === "string" ? args.targetLang : "auto",
            lang,
          });
          data = {
            meeting: {
              meetingId: m.id,
              title: m.title,
              status: m.status,
              liveUrl: `${appUrl}/live/${m.shareToken}`,
              shareToken: m.shareToken,
              translateEnabled: m.translateEnabled,
              targetLang: m.targetLang,
              durationMs: m.durationMs,
              segmentCount: 0,
              minutes: null,
            },
            hint: FB[lang].hint,
          };
          break;
        }
        case "meeting_get_transcript": {
          const meetingId = await resolveMeetingId(auth.workspaceId, args.meetingId);
          const sinceSeq = typeof args.sinceSeq === "number" ? args.sinceSeq : undefined;
          const [meeting, segments] = await Promise.all([
            meetingsSvc.getMeetingById(auth.workspaceId, meetingId),
            meetingsSvc.listSegments(auth.workspaceId, meetingId, sinceSeq),
          ]);
          if (!meeting) throw new AppError("meeting_not_found");
          data = {
            meeting: {
              meetingId: meeting.id,
              title: meeting.title,
              status: meeting.status,
              liveUrl: `${appUrl}/live/${meeting.shareToken}`,
              durationMs: meeting.durationMs,
              segmentCount: meeting.segmentCount,
              minutes: meeting.minutes ?? null,
            },
            segments: segments.map((s) => ({
              seq: s.seq,
              startMs: s.startMs,
              endMs: s.endMs,
              speaker: s.speaker,
              text: s.text,
              translation: s.translation,
            })),
          };
          break;
        }
        case "meeting_list": {
          const limit = Math.min(50, Math.max(1, Number(args.limit) || 10));
          const list = await meetingsSvc.listMeetings(auth.workspaceId, limit);
          data = {
            meetings: list.map((m) => ({
              meetingId: m.id,
              title: m.title,
              status: m.status,
              liveUrl: `${appUrl}/live/${m.shareToken}`,
              durationMs: m.durationMs,
              segmentCount: m.segmentCount,
              hasMinutes: Boolean(m.minutes),
              startedAt: m.startedAt,
            })),
          };
          break;
        }
        case "meeting_rename_speaker": {
          const meetingId = await resolveMeetingId(auth.workspaceId, args.meetingId);
          const from = String(args.from ?? "");
          const to = String(args.to ?? "");
          const res = await meetingsSvc.renameSpeaker(auth.workspaceId, meetingId, from, to);
          data = { meetingId, ...res };
          break;
        }
        case "meeting_generate_minutes": {
          const meetingId = await resolveMeetingId(auth.workspaceId, args.meetingId);
          const minutes = await meetingsSvc.generateMinutes(auth.workspaceId, meetingId, lang);
          const m = await meetingsSvc.getMeetingById(auth.workspaceId, meetingId);
          data = {
            meeting: m
              ? {
                  meetingId: m.id,
                  title: m.title,
                  status: m.status,
                  liveUrl: `${appUrl}/live/${m.shareToken}`,
                  durationMs: m.durationMs,
                  segmentCount: m.segmentCount,
                  minutes,
                }
              : { meetingId, minutes },
            minutes,
          };
          break;
        }
        case "meeting_stop": {
          const meetingId = await resolveMeetingId(auth.workspaceId, args.meetingId);
          const m = await meetingsSvc.stopMeeting(auth.workspaceId, meetingId);
          data = {
            meeting: m
              ? {
                  meetingId: m.id,
                  title: m.title,
                  status: m.status,
                  liveUrl: `${appUrl}/live/${m.shareToken}`,
                  durationMs: m.durationMs,
                  segmentCount: m.segmentCount,
                  minutes: m.minutes ?? null,
                }
              : { meetingId, status: "ended", durationMs: 0 },
          };
          break;
        }
        default:
          return rpcError(id, -32601, errorText("mcp_unknown_tool", lang, { name: toolName }));
      }

      const wantsApp = APP_TOOLS.has(toolName);
      return rpcResult(id, {
        // 文本内容保留给不支持 MCP Apps 的客户端（降级为可读 Markdown）
        content: [{ type: "text", text: renderTextFallback(toolName, data, lang) }],
        structuredContent: { ...(data as Record<string, unknown>), lang },
        ...(wantsApp ? { _meta: { ui: { resourceUri: UI_RESOURCE_URI } } } : {}),
      });
    } catch (err) {
      const message = localizeError(err, lang, "tool_failed");
      return rpcResult(id, {
        isError: true,
        content: [{ type: "text", text: message }],
      });
    }
  }

  return rpcError(id, -32601, errorText("mcp_unsupported_method", lang, { method: String(method ?? "") }));
}
