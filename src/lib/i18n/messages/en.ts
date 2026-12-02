import type { Messages } from "./zh";

export const en: Messages = {
  common: {
    steplan: "STEPLAN",
    getStarted: "Get started free",
    login: "Sign in",
    back: "Back",
    docs: "Docs",
    capabilities: "Features",
    access: "Integrate",
    workflow: "How it works",
    copied: "Copied",
    langSwitchAria: "Switch language",
    langZh: "中文",
    langEn: "EN",
    friendLinks: "Friends",
  },

  meta: {
    siteTitle: "AgentMeet — Give any AI agent real-time meeting ears",
    titleTemplate: "%s | AgentMeet",
    description:
      "Agent-native real-time meeting infrastructure. Standard MCP + REST API: one config lets Cursor, Claude, Dify, Coze or your own agent start a no-login live recording, read bilingual transcripts with voiceprint speaker labels as the meeting happens, and generate structured minutes in one click.",
    keywords: [
      "AI meeting minutes",
      "MCP server",
      "real-time transcription",
      "speaker diarization",
      "voiceprint recognition",
      "bilingual meeting translation",
      "AI agent meetings",
      "meeting minutes API",
    ],
    ogDescription:
      "Standard MCP + REST API give any AI agent real-time meeting recording, bilingual transcripts, voiceprint speaker diarization and structured minutes.",
    twitterTitle: "AgentMeet — Agent-native meeting infrastructure",
    twitterDescription: "One MCP config. Your agent actually listens to the meeting.",
    docsTitle: "Docs — MCP & REST API",
    docsDescription:
      "AgentMeet docs: MCP Streamable HTTP tool list, MCP Apps cards, REST API v1 endpoints and Webhook HMAC-SHA256 verification.",
    loginTitle: "Sign in",
    registerTitle: "Create workspace",
    notFoundTitle: "Page not found",
  },

  landing: {
    heroLine1: "Give any AI agent",
    heroPre: "",
    heroHl: "real-time meeting ears",
    heroSub:
      "One MCP config and your agent can start a no-login live recording, read bilingual transcripts with voiceprint speaker labels as people talk, coach you mid-meeting, and deliver structured minutes the moment it ends.",
    ctaMcp: "Get your MCP config",
    ctaSee: "See how to integrate",
    specs: ["MCP STREAMABLE HTTP", "REST API V1", "HMAC WEBHOOK"],
    stats: [
      { v: "6", k: "MCP TOOLS" },
      { v: "0", k: "CLIENT INSTALLS" },
      { v: "2", k: "AUDIO SOURCES MIXED" },
      { v: "3", k: "REALTIME WEBHOOK EVENTS" },
    ],
    capabilitiesTitle: "Meetings, built in three layers",
    capabilities: [
      {
        title: "Cards right in the chat",
        desc: "Built on MCP Apps: when your agent calls a tool, an interactive recorder card renders inside the conversation. Read the transcript, start recording, get minutes — without leaving the chat.",
      },
      {
        title: "Dual-source mixing",
        desc: "Mic and browser-tab audio are captured and mixed in real time. Join an online meeting with headphones and both sides land in the transcript — no speakers needed.",
      },
      {
        title: "Original first, translation after",
        desc: "Transcription and translation are decoupled: the original appears in milliseconds while the translation fills in asynchronously. Chinese–English both ways, or re-translate into Japanese, Spanish, German or French.",
      },
      {
        title: "Voiceprint speaker ID",
        desc: "36-dim MFCC plus pitch clustering, pure TypeScript, zero Python. Click a label to rename it; rename to an existing name and the voiceprints merge automatically.",
      },
      {
        title: "No-login recording link",
        desc: "Your agent gets a private link on every call. Send it to a client or colleague — they click and record, no sign-up, no app.",
      },
      {
        title: "Signed realtime webhooks",
        desc: "Pushed on every recognized segment, on meeting end and when minutes are ready — all signed with HMAC-SHA256 so you can verify them.",
      },
    ],
    tiersTitle: "From a voice to the minutes",
    tiers: [
      {
        tier: "Stage 1",
        title: "Capture",
        items: ["16kHz PCM AudioWorklet", "Auto-split on pauses", "IndexedDB weak-network resume"],
        state: "Done",
      },
      {
        tier: "Stage 2",
        title: "Understand",
        items: [
          "Bilingual transcripts, async translation",
          "Voiceprint speaker diarization",
          "Speaker rename & merge",
        ],
        state: "Done",
      },
      {
        tier: "Stage 3",
        title: "Deliver",
        items: ["Structured meeting minutes", "MCP cards & REST API", "Signed webhook delivery"],
        state: "Done",
      },
    ],
    mcpTitle1: "Standard protocol,",
    mcpTitle2: "paste and go",
    mcpBody:
      "Implements MCP Streamable HTTP (JSON-RPC 2.0) at a fixed `/api/mcp` endpoint with Bearer auth. The MCP Apps extension is supported too, so tool results render as interactive cards in compatible clients.",
    mcpTools: [
      { name: "meeting_start", desc: "Create a meeting, return the recording link" },
      { name: "meeting_get_transcript", desc: "Read the bilingual transcript live" },
      { name: "meeting_list", desc: "List workspace meetings" },
      { name: "meeting_rename_speaker", desc: "Rename / merge speakers" },
      { name: "meeting_generate_minutes", desc: "Generate structured minutes" },
      { name: "meeting_stop", desc: "End the meeting and fire webhooks" },
    ],
    mcpAlso: "ALSO AVAILABLE · REST + WEBHOOK",
    workflowTitle: "Four steps to put an agent to work",
    steps: [
      {
        title: "Sign up, get an API key",
        desc: "A workspace and your first am_live_ key are created automatically; copy the MCP config in one click from the console.",
      },
      {
        title: "Paste the config into your agent",
        desc: "Cursor, Claude, Dify, Coze or your own agent connects straight to /api/mcp. No glue code.",
      },
      {
        title: "Agent starts the meeting",
        desc: "The agent calls meeting_start, gets a no-login recording link, and hands it to a human to open.",
      },
      {
        title: "Join in as it happens",
        desc: "Pull the transcript any time mid-meeting for live reminders, talking points and objection handling.",
      },
    ],
    guarantees: [
      { t: "Tenant isolation", d: "Every account has its own workspace; meetings and keys are never shared." },
      { t: "Survives bad networks", d: "The browser queues and retries uploads, resuming automatically after reconnect." },
      { t: "Revocable keys", d: "API keys are stored hashed and can be revoked any time; every call is traceable." },
    ],
    sloganLine1: "Carry only what matters,",
    sloganLine2: "go the farthest.",
    sloganLabel: "SEND ONLY WHAT MATTERS",
    ctaDocs: "Read the docs",
  },

  docs: {
    h1: "Two paths, one set of keys",
    intro:
      "Standard MCP Streamable HTTP for AI agents; REST API v1 plus signed webhooks for your business systems. Both share the same `am_live_` keys.",
    s1Title: "MCP config",
    s1Body:
      "Fixed endpoint `POST /api/mcp` with Bearer auth. Paste it into Cursor, Claude Desktop, Dify or any MCP client.",
    s1Lang:
      "UI text and errors default to Chinese. For English append `?lang=en` to the endpoint (or send the header `x-locale: en`) — tool descriptions, errors and cards all switch to English.",
    s2Title: "Tools",
    tools: [
      { name: "meeting_start", args: "title?, translateEnabled?, targetLang?", desc: "Create a meeting and return the no-login recording link liveUrl." },
      { name: "meeting_get_transcript", args: "meetingId?, sinceSeq?", desc: "Read transcript and translations; use sinceSeq for incremental pulls." },
      { name: "meeting_list", args: "limit?", desc: "List recent meetings in the workspace." },
      { name: "meeting_rename_speaker", args: "from, to, meetingId?", desc: "Rename a speaker; merges voiceprints if the target name already exists." },
      { name: "meeting_generate_minutes", args: "meetingId?, language?", desc: "Generate summary, decisions, action items, needs, risks and next steps; language can be zh or en." },
      { name: "meeting_stop", args: "meetingId?", desc: "End the meeting, total up the duration and fire meeting.ended." },
    ],
    s3Title: "In-chat cards (MCP Apps)",
    s3Body:
      "The MCP Apps extension is implemented: meeting tools carry `_meta.ui.resourceUri`, and `resources/list` exposes `ui://agent-meet/recorder.html` (MIME `text/html;profile=mcp-app`). Clients that support the extension render results as interactive cards.",
    s3Bullets: [
      "See status, duration, speaker count and the latest transcript (with translations) in the card",
      "Open the no-login recording page in one click (ui/open-link)",
      "Refresh the transcript and generate minutes (reverse tools/call from the card)",
      "\"Ask agent to analyze\" turns the transcript into a prompt sent back to the chat (ui/message)",
      "Clients without MCP Apps fall back to a readable Markdown card",
    ],
    s4Title: "REST API v1",
    s4Body: "Every endpoint requires `Authorization: Bearer am_live_...`",
    restCreate: "Create a meeting and get the no-login recording link",
    restTitle: "Customer discovery interview",
    restTranscript: "Pull the transcript incrementally",
    restMinutes: "Generate structured minutes",
    s5Title: "Webhook verification",
    s5Body:
      "Three events: `segment.created` `meeting.ended` `minutes.ready`. Each delivery carries `X-AgentMeet-Signature`.",
    verifyComment: "Verify in Node.js",
    s6Title: "No-login recording page",
    s6Body:
      "`/live/<shareToken>` records with no sign-in. Choose \"Mic only\" or \"Dual-source (mic + tab audio)\": the first suits in-person or speakerphone meetings, the second suits online meetings with headphones. The page includes weak-network resume, live bilingual captions, speaker rename and minutes export.",
  },

  auth: {
    loginTitle: "Sign in",
    loginSub: "Manage meetings, API keys and webhooks",
    registerTitle: "Create your workspace",
    registerSub: "Your first API key and MCP config are issued right after sign-up",
    email: "EMAIL",
    password: "PASSWORD",
    passwordMin: "PASSWORD · 6+ characters",
    name: "NAME",
    namePlaceholder: "e.g. Alex Chen",
    loginBtn: "Sign in",
    loginLoading: "Signing in…",
    loginFailed: "Sign-in failed",
    noAccount: "No account yet?",
    freeRegister: "Sign up free",
    registerBtn: "Create account",
    registerLoading: "Creating…",
    registerFailed: "Sign-up failed",
    hasAccount: "Already have an account?",
    directLogin: "Sign in",
  },

  shell: {
    navMeetings: "Meetings",
    navKeys: "API Keys",
    navWebhooks: "Webhooks",
    navDocs: "Docs",
    logout: "Sign out",
  },

  dashboard: {
    title: "Meetings",
    sub: "Meetings created from the console, MCP and REST API all land here",
    titlePlaceholder: "Meeting title (optional)",
    create: "New & record",
    creating: "Creating…",
    loading: "Loading…",
    emptyTitle: "No meetings yet",
    emptyBody:
      "Create one with the button above, or configure MCP in Cursor / Claude and let your agent start a meeting.",
    hasMinutes: "Minutes ready",
    segments: "{n} segments",
    dur: "{m}m {s}s",
    durSec: "{s}s",
    livePage: "Record",
    detail: "Details",
    delete: "Delete meeting",
    confirmDelete: "Delete this meeting record?",
  },

  keys: {
    title: "API Keys",
    sub: "Copy the MCP config below into Cursor, Claude, Dify or any agent that supports Streamable HTTP",
    newKeyLabel: "NEW KEY · shown once",
    copy: "Copy",
    copied: "Copied",
    copyAll: "Copy all",
    workspaceKeys: "Workspace keys",
    notePlaceholder: "Note, e.g. Cursor / Dify",
    create: "Create",
    empty: "No keys yet",
    revoked: "Revoked",
    neverUsed: "Never used",
    revoke: "Revoke",
    confirmRevoke: "Agents using this key will stop working once it is revoked. Revoke it?",
    defaultKeyName: "Agent Key",
  },

  webhooks: {
    title: "Webhooks",
    sub: "Pushed in real time, signed with HMAC-SHA256, when a segment is transcribed, a meeting ends or minutes are ready",
    add: "Add",
    empty: "No webhooks configured",
    events: "EVENTS",
    createFailed: "Failed to create",
  },

  meetingDetail: {
    back: "Back to meetings",
  },

  live: {
    badge: "LIVE · NO-LOGIN RECORDING",
  },

  recorder: {
    langOptions: {
      auto: "Chinese ⇄ English (auto)",
      zh: "Translate all to Chinese",
      en: "Translate all to English",
      ja: "Translate all to Japanese",
      es: "Translate all to Spanish",
      de: "Translate all to German",
      fr: "Translate all to French",
    },
    statusMix: "Recording mic + tab audio · agents can read it live via MCP",
    statusMic: "Recording from mic · agents can read it live via MCP",
    statusEnded: "Meeting ended",
    statusReady: "Ready · once you start recording, agents can read the transcript live",
    queue: "Queue {n}",
    copied: "Copied",
    shareLink: "Recording link",
    export: "Export",
    modeMic: "Mic only",
    modeMix: "Mic + tab audio",
    start: "Start recording",
    micBlocked: "Microphone blocked",
    stop: "End meeting",
    generating: "Generating…",
    regenMinutes: "Regenerate minutes",
    genMinutes: "Generate minutes",
    liveTranslate: "Live translation",
    translating: "Translating…",
    startFailed: "Couldn't start recording",
    retry: "Try again",
    permHelp: "Permission help",
    switchToMic: "Use mic only",
    transcript: "Transcript",
    renameHint: "Click a speaker label to rename or merge",
    emptyRecording: "Listening… pause briefly after a sentence and the transcript and translation will appear…",
    emptyIdle: "Click “Start recording” to begin capturing the meeting",
    minutesFailed: "Failed to generate minutes",
    startError: "Failed to start recording",
    speakerDefault: "Speaker",
    exportMinutes: "Meeting minutes",
    exportDecisions: "Key decisions",
    exportActions: "Action items",
    exportTranscript: "Full transcript",
    ownerTbd: "TBD",
    helpUrl: "https://support.google.com/chrome/answer/2693767?hl=en",
  },

  queue: {
    uploadFailed: "Upload failed ({status})",
    skipped: "A short audio clip couldn't be recognized and was skipped; continuing",
    network: "Network hiccup, retrying shortly: {detail}",
  },

  capture: {
    messages: {
      "mic-denied":
        "Microphone permission was denied. Click the lock / camera icon at the left of the address bar → set “Microphone” to “Allow” → reload this page and try again. On macOS, also enable your browser under System Settings → Privacy & Security → Microphone.",
      "mic-not-found":
        "No microphone found. Connect a mic or headset, and make sure the input device is enabled in your system sound settings.",
      "mic-busy":
        "The microphone is in use by another app (e.g. Zoom, Teams, WeChat calls). Close those apps and try again.",
      "display-denied":
        "Sharing was cancelled or the browser denied screen capture. Click “Start recording” again, choose a tab, and allow tab audio sharing.",
      "display-unsupported":
        "This browser can't capture tab / system audio. Use desktop Chrome or Edge; on mobile, switch to “Mic only”.",
      "display-no-audio":
        "“Share tab audio / system audio” wasn't ticked. Click “Start recording” again, tick “Share audio” at the bottom of the picker, then choose the meeting tab you want to record.",
      "display-not-found": "No shareable audio source found.",
      "insecure-context":
        "Recording requires a secure (HTTPS) context. Open this page via https:// (localhost is fine).",
      unsupported:
        "This browser doesn't support the recording API. Use the latest Chrome / Edge / Safari and make sure the page is opened over HTTPS.",
      unknown: "Couldn't start recording. Please reload the page and try again.",
    },
    hints: {
      "mic-denied": {
        title: "Microphone permission denied",
        steps: [
          "Click the lock icon (or camera icon) at the left of the address bar",
          "Set “Microphone” to “Allow”, then reload this page",
          "On macOS, also enable your browser under System Settings → Privacy & Security → Microphone",
          "If you previously clicked “Block”, remove the block under Site settings → Microphone",
        ],
      },
      "mic-not-found": {
        title: "No microphone detected",
        steps: [
          "Make sure a microphone or headset is connected",
          "In system sound settings, check the input device is selected and not muted",
        ],
      },
      "mic-busy": {
        title: "Microphone in use by another app",
        steps: [
          "Close Zoom / Teams / WeChat calls or anything else using the microphone",
          "Then try recording again",
        ],
      },
      "display-no-audio": {
        title: "Audio sharing wasn't ticked",
        steps: [
          "Click “Start recording” again",
          "Pick the meeting tab you want to record in the dialog",
          "Be sure to tick “Also share tab audio” at the bottom left, then click “Share”",
        ],
      },
      "display-denied": {
        title: "Sharing cancelled or permission denied",
        steps: [
          "Click “Start recording” again and allow sharing",
          "To record an online meeting, pick the meeting's tab and tick audio",
        ],
      },
      "display-unsupported": {
        title: "This browser can't share audio",
        steps: [
          "Use desktop Chrome or Edge",
          "Or switch to “Mic only” (works for speakerphone meetings)",
        ],
      },
      "insecure-context": {
        title: "HTTPS required",
        steps: [
          "Open this page via an https:// address",
          "On local dev, localhost counts as secure and works as-is",
        ],
      },
      unsupported: {
        title: "Recording not supported in this browser",
        steps: ["Upgrade to the latest Chrome / Edge / Safari", "And make sure the page is opened over HTTPS"],
      },
    },
  },

  minutes: {
    heading: "MINUTES · AI SUMMARY",
    decisions: "Key decisions",
    actions: "Action items",
    needs: "Core needs",
    risks: "Risks",
    next: "Next steps",
    ownerTbd: "TBD",
    actionLine: "{owner}: {text}",
    dueWrap: " ({due})",
  },

  speaker: {
    renameTitle: "Click to rename this speaker (rename to an existing name to merge voiceprints)",
    saving: "Saving…",
    placeholder: "Enter a name",
    mergeInto: "Or merge into an existing speaker",
    mergeTo: "Merge into “{name}”",
  },

  meetingDefaults: {
    title: "Meeting",
    translationLabel: "Translation: ",
    workspaceName: "{name}'s workspace",
    defaultKey: "Default Agent Key",
  },

  notFound: {
    title: "Page not found",
    body: "The page you're looking for doesn't exist or the link has expired.",
    home: "Back to home",
  },
};
