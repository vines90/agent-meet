/**
 * 中文词典（默认语言，同时作为类型基准：en.ts 必须与此结构完全一致）。
 * 行内 `代码` 用反引号包裹，渲染时由 <Rich /> 转成 <code>。
 */
export const zh = {
  common: {
    steplan: "STEPLAN 阶梯计划",
    getStarted: "免费开始",
    login: "登录",
    back: "返回",
    docs: "文档",
    capabilities: "能力",
    access: "接入",
    workflow: "流程",
    copied: "已复制",
    langSwitchAria: "切换语言",
    langZh: "中文",
    langEn: "EN",
    friendLinks: "友情链接",
  },

  meta: {
    siteTitle: "AgentMeet — 给任何 AI Agent 装上实时会议耳朵",
    titleTemplate: "%s｜AgentMeet",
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
    ogDescription:
      "标准 MCP 协议 + REST API，让任何 AI Agent 立刻拥有实时会议录音、双语逐字稿、声纹说话人分离与结构化纪要能力。",
    twitterTitle: "AgentMeet — Agent-Native 会议基础设施",
    twitterDescription: "一段 MCP 配置，让 Agent 真正听懂会议。",
    docsTitle: "接入文档 — MCP 与 REST API",
    docsDescription:
      "AgentMeet 接入文档：MCP Streamable HTTP 工具清单、MCP Apps 卡片、REST API v1 端点、Webhook HMAC-SHA256 验签。",
    loginTitle: "登录",
    registerTitle: "创建工作区",
    notFoundTitle: "页面不存在",
  },

  landing: {
    heroLine1: "给任何 AI Agent",
    heroPre: "装上",
    heroHl: "实时会议耳朵",
    heroSub:
      "一段 MCP 配置，Agent 就能发起免登录实时录音，边开会边读双语逐字稿与声纹说话人。会中出谋划策，会后直接产出结构化纪要。",
    ctaMcp: "获取 MCP 配置",
    ctaSee: "看接入方式",
    specs: ["MCP STREAMABLE HTTP", "REST API V1", "HMAC WEBHOOK"],
    stats: [
      { v: "6", k: "MCP TOOL" },
      { v: "0", k: "客户端安装" },
      { v: "2", k: "路音频混录" },
      { v: "3", k: "实时回调事件" },
    ],
    capabilitiesTitle: "会议这块，做成三层",
    capabilities: [
      {
        title: "对话流里直接出卡片",
        desc: "基于 MCP Apps，Agent 调用工具后对话里直接渲染可交互录音卡片。看逐字稿、开录音、出纪要，都不离开对话。",
      },
      {
        title: "双路混录",
        desc: "麦克风与浏览器标签页音频同时采集实时混音。戴耳机开线上会，双方声音都进逐字稿，不用外放。",
      },
      {
        title: "先出原文，再补译文",
        desc: "转写与翻译解耦：原文毫秒级上屏，译文异步补齐不阻塞实时流。中英互译，亦可重译为日西德法。",
      },
      {
        title: "声纹认人",
        desc: "36 维 MFCC 加基频聚类，纯 TypeScript，零 Python 依赖。点标签改名，改成已有名字自动合并声纹。",
      },
      {
        title: "免登录录音链接",
        desc: "Agent 调用即得专属链接。发给客户同事，点开就能录，不注册、不装 App。",
      },
      {
        title: "签名实时回调",
        desc: "每段识别即推送，会议结束与纪要就绪也推送，全部带 HMAC-SHA256 签名可验。",
      },
    ],
    tiersTitle: "从一段声音，到一份纪要",
    tiers: [
      {
        tier: "第一阶",
        title: "采集",
        items: ["16kHz PCM AudioWorklet", "停顿自动切段", "IndexedDB 弱网续传"],
        state: "已完成",
      },
      {
        tier: "第二阶",
        title: "理解",
        items: ["双语转写与异步翻译", "声纹说话人分离", "说话人改名与合并"],
        state: "已完成",
      },
      {
        tier: "第三阶",
        title: "交付",
        items: ["结构化会议纪要", "MCP 卡片与 REST API", "签名 Webhook 推送"],
        state: "已完成",
      },
    ],
    mcpTitle1: "标准协议",
    mcpTitle2: "粘上就能用",
    mcpBody:
      "实现 MCP Streamable HTTP（JSON-RPC 2.0），端点固定 `/api/mcp`，Bearer 鉴权。同时实现了 MCP Apps 扩展，工具结果在支持的客户端里直接渲染成可交互卡片。",
    mcpTools: [
      { name: "meeting_start", desc: "建会，返回录音链接" },
      { name: "meeting_get_transcript", desc: "实时读双语逐字稿" },
      { name: "meeting_list", desc: "列出工作区会议" },
      { name: "meeting_rename_speaker", desc: "说话人改名 / 合并" },
      { name: "meeting_generate_minutes", desc: "生成结构化纪要" },
      { name: "meeting_stop", desc: "结束会议并回调" },
    ],
    mcpAlso: "ALSO AVAILABLE · REST + WEBHOOK",
    workflowTitle: "四步，Agent 上岗",
    steps: [
      {
        title: "注册，拿 API Key",
        desc: "自动创建工作区并签发首个 am_live_ 密钥，控制台一键复制 MCP 配置。",
      },
      {
        title: "把配置粘进 Agent",
        desc: "Cursor、Claude、Dify、Coze 或自建 Agent 直连 /api/mcp，不写胶水代码。",
      },
      {
        title: "Agent 发起会议",
        desc: "Agent 调 meeting_start 拿到免登录录音链接，转给真人打开。",
      },
      {
        title: "边开会边参与",
        desc: "会议中随时拉取逐字稿，做实时提醒、话术建议与异议应对。",
      },
    ],
    guarantees: [
      { t: "租户隔离", d: "每个账号独立工作区，会议与密钥互不可见。" },
      { t: "弱网不丢音", d: "浏览器端排队重传，断网恢复后自动续传。" },
      { t: "密钥可吊销", d: "API Key 哈希存储，随时吊销，调用可追溯。" },
    ],
    sloganLine1: "只带最核心的，",
    sloganLine2: "去最远的地方。",
    sloganLabel: "SEND ONLY WHAT MATTERS",
    ctaDocs: "接入文档",
  },

  docs: {
    h1: "两条路，同一套密钥",
    intro:
      "标准 MCP Streamable HTTP 协议给 AI Agent 用，REST API v1 加签名 Webhook 给业务系统用。两者共用 `am_live_` 密钥。",
    s1Title: "MCP 配置",
    s1Body:
      "端点固定 `POST /api/mcp`，Bearer 鉴权。粘贴到 Cursor、Claude Desktop、Dify 或任意 MCP 客户端。",
    s1Lang:
      "界面与报错默认中文；需要英文时在端点后加 `?lang=en`（或请求头 `x-locale: en`），工具说明、报错与卡片都会切换为英文。",
    s2Title: "工具清单",
    tools: [
      { name: "meeting_start", args: "title?, translateEnabled?, targetLang?", desc: "建会并返回免登录录音链接 liveUrl。" },
      { name: "meeting_get_transcript", args: "meetingId?, sinceSeq?", desc: "读取逐字稿与译文；sinceSeq 用于增量拉取。" },
      { name: "meeting_list", args: "limit?", desc: "列出工作区最近会议。" },
      { name: "meeting_rename_speaker", args: "from, to, meetingId?", desc: "说话人改名；目标名已存在则合并声纹。" },
      { name: "meeting_generate_minutes", args: "meetingId?, language?", desc: "生成摘要、决议、待办、诉求、风险与下一步；language 可指定 zh / en。" },
      { name: "meeting_stop", args: "meetingId?", desc: "结束会议，汇总时长并触发 meeting.ended。" },
    ],
    s3Title: "对话流内卡片（MCP Apps）",
    s3Body:
      "已实现 MCP Apps 扩展：会议类工具都带 `_meta.ui.resourceUri`，并在 `resources/list` 暴露 `ui://agent-meet/recorder.html`（MIME `text/html;profile=mcp-app`）。支持该扩展的客户端会把结果渲染成可交互卡片。",
    s3Bullets: [
      "卡片内查看状态、时长、说话人数与最近逐字稿（含译文）",
      "一键打开免登录录音页（ui/open-link）",
      "刷新逐字稿、生成纪要（卡片内反向 tools/call）",
      "「让 Agent 分析」把逐字稿整理成 prompt 发回对话（ui/message）",
      "不支持 MCP Apps 的客户端自动降级为可读 Markdown 卡片",
    ],
    s4Title: "REST API v1",
    s4Body: "全部接口需 `Authorization: Bearer am_live_...`",
    restCreate: "建会并拿到免登录录音链接",
    restTitle: "客户需求访谈",
    restTranscript: "增量拉取逐字稿",
    restMinutes: "生成结构化纪要",
    s5Title: "Webhook 验签",
    s5Body:
      "三类事件：`segment.created` `meeting.ended` `minutes.ready`。推送时带 `X-AgentMeet-Signature`。",
    verifyComment: "Node.js 验签",
    s6Title: "免登录录音页",
    s6Body:
      "`/live/<shareToken>` 无需登录即可录音。支持「仅麦克风」与「双路混录（麦克风 + 标签页音频）」：前者适合线下或外放，后者适合戴耳机开线上会。页面内置弱网重传、实时双语字幕、说话人改名与纪要导出。",
  },

  auth: {
    loginTitle: "登录",
    loginSub: "管理会议记录、API Key 与 Webhook",
    registerTitle: "创建工作区",
    registerSub: "注册后自动签发首个 API Key 与 MCP 配置",
    email: "EMAIL",
    password: "PASSWORD",
    passwordMin: "PASSWORD · 至少 6 位",
    name: "NAME · 昵称",
    namePlaceholder: "例如：李阳",
    loginBtn: "登录",
    loginLoading: "登录中…",
    loginFailed: "登录失败",
    noAccount: "还没有账号？",
    freeRegister: "免费注册",
    registerBtn: "立即注册",
    registerLoading: "创建中…",
    registerFailed: "注册失败",
    hasAccount: "已有账号？",
    directLogin: "直接登录",
  },

  shell: {
    navMeetings: "会议",
    navKeys: "API Key",
    navWebhooks: "Webhooks",
    navDocs: "文档",
    logout: "退出",
  },

  dashboard: {
    title: "会议",
    sub: "控制台、MCP 与 REST API 创建的会议统一沉淀在此",
    titlePlaceholder: "会议标题（可选）",
    create: "新建并录音",
    creating: "创建中…",
    loading: "加载中…",
    emptyTitle: "还没有会议",
    emptyBody: "点击右上角新建，或在 Cursor / Claude 里配置 MCP 后直接让 Agent 发起会议。",
    hasMinutes: "已出纪要",
    segments: "{n} 段",
    dur: "{m}分{s}秒",
    durSec: "{s}秒",
    livePage: "录音页",
    detail: "详情",
    delete: "删除会议",
    confirmDelete: "确定删除这场会议记录？",
  },

  keys: {
    title: "API Key",
    sub: "复制下方 MCP 配置，粘贴到 Cursor、Claude、Dify 或任意支持 Streamable HTTP 的 Agent",
    newKeyLabel: "NEW KEY · 仅展示一次",
    copy: "复制",
    copied: "已复制",
    copyAll: "一键复制",
    workspaceKeys: "工作区密钥",
    notePlaceholder: "备注，如 Cursor / Dify",
    create: "创建",
    empty: "还没有密钥",
    revoked: "已吊销",
    neverUsed: "从未使用",
    revoke: "吊销",
    confirmRevoke: "吊销后使用该 Key 的 Agent 将无法调用，确认吊销？",
    defaultKeyName: "Agent Key",
  },

  webhooks: {
    title: "Webhooks",
    sub: "会议产出一段逐字稿、结束或纪要就绪时，以 HMAC-SHA256 签名实时推送",
    add: "添加",
    empty: "暂未配置 Webhook",
    events: "EVENTS",
    createFailed: "创建失败",
  },

  meetingDetail: {
    back: "返回会议列表",
  },

  live: {
    badge: "LIVE · 免登录录音",
  },

  recorder: {
    langOptions: {
      auto: "中英自动互译",
      zh: "全部译成中文",
      en: "全部译成英文",
      ja: "全部译成日语",
      es: "全部译成西语",
      de: "全部译成德语",
      fr: "全部译成法语",
    },
    statusMix: "双路混录中（麦克风 + 标签页音频）· Agent 可通过 MCP 实时读取",
    statusMic: "麦克风录音中 · Agent 可通过 MCP 实时读取",
    statusEnded: "会议已结束",
    statusReady: "就绪 · 开始录音后 Agent 可实时同步阅读逐字稿",
    queue: "队列 {n}",
    copied: "已复制",
    shareLink: "录音链接",
    export: "导出",
    modeMic: "仅麦克风",
    modeMix: "双路混录",
    start: "开始录音",
    micBlocked: "麦克风权限已阻止",
    stop: "结束会议",
    generating: "生成中…",
    regenMinutes: "重新生成纪要",
    genMinutes: "生成纪要",
    liveTranslate: "实时翻译",
    translating: "翻译中…",
    startFailed: "录音启动失败",
    retry: "重新尝试",
    permHelp: "权限帮助",
    switchToMic: "改用仅麦克风",
    transcript: "逐字稿",
    renameHint: "点说话人标签可改名或合并",
    emptyRecording: "正在收音，说完一句停顿片刻就会出现转写与译文…",
    emptyIdle: "点击「开始录音」开始采集会议声音",
    minutesFailed: "生成纪要失败",
    startError: "启动录音失败",
    speakerDefault: "说话人",
    exportMinutes: "会议纪要",
    exportDecisions: "关键决议",
    exportActions: "待办行动项",
    exportTranscript: "完整逐字稿",
    ownerTbd: "待定",
    helpUrl: "https://support.google.com/chrome/answer/2693767",
  },

  queue: {
    uploadFailed: "上传失败（{status}）",
    skipped: "有一小段音频无法识别，已自动跳过并继续处理",
    network: "网络波动，稍后重试：{detail}",
  },

  capture: {
    messages: {
      "mic-denied":
        "麦克风权限被拒绝。请点击浏览器地址栏左侧的锁形/摄像机图标 → 将「麦克风」改为「允许」→ 刷新页面后重试。若在 macOS 上，还需到「系统设置 → 隐私与安全性 → 麦克风」中勾选你的浏览器。",
      "mic-not-found":
        "未检测到可用麦克风。请连接麦克风或耳机，并在系统声音设置中确认输入设备已启用。",
      "mic-busy": "麦克风被其他程序占用（如腾讯会议、Zoom、微信语音）。请关闭这些程序后重试。",
      "display-denied":
        "已取消共享或浏览器拒绝了屏幕录制权限。点击「开始录音」重新选择，并允许共享标签页音频。",
      "display-unsupported":
        "当前浏览器不支持采集标签页/系统音频。请使用桌面版 Chrome 或 Edge；若在手机上，请改用「仅麦克风」模式。",
      "display-no-audio":
        "没有勾选「同时分享标签页音频 / 系统音频」。请重新点击「开始录音」，在弹出的选择框底部勾选「分享音频」，然后选择要录制的会议标签页。",
      "display-not-found": "未找到可共享的音频源。",
      "insecure-context": "录音需要 HTTPS 安全上下文。请用 https:// 地址打开本页面（localhost 除外）。",
      unsupported:
        "当前浏览器不支持录音 API。请改用最新版 Chrome / Edge / Safari，并确认通过 HTTPS 打开。",
      unknown: "启动录音失败，请刷新页面后重试。",
    },
    hints: {
      "mic-denied": {
        title: "麦克风权限被拒绝",
        steps: [
          "点击浏览器地址栏左侧的锁形图标（或摄像机图标）",
          "将「麦克风」一项改为「允许」，然后刷新本页面",
          "macOS 用户还需到「系统设置 → 隐私与安全性 → 麦克风」勾选浏览器",
          "若之前误点了「阻止」，需在「网站设置 → 麦克风」中移除该站点的阻止记录",
        ],
      },
      "mic-not-found": {
        title: "未检测到麦克风",
        steps: ["确认已连接麦克风或耳机", "在系统声音设置中检查输入设备是否被选中、是否静音"],
      },
      "mic-busy": {
        title: "麦克风被其他程序占用",
        steps: ["关闭腾讯会议 / Zoom / 微信语音等正在使用麦克风的程序", "然后重新尝试录音"],
      },
      "display-no-audio": {
        title: "没有勾选共享音频",
        steps: [
          "重新点击「开始录音」",
          "在弹出的选择框中选中要录制的会议标签页",
          "务必勾选左下角「同时分享标签页音频」再点「分享」",
        ],
      },
      "display-denied": {
        title: "已取消共享或权限被拒",
        steps: ["重新点击「开始录音」并允许共享", "如需录制线上会议，请选择会议所在标签页并勾选音频"],
      },
      "display-unsupported": {
        title: "当前浏览器不支持共享音频",
        steps: ["请使用桌面版 Chrome 或 Edge", "或改用「仅麦克风」模式（适合外放会议）"],
      },
      "insecure-context": {
        title: "需要 HTTPS 环境",
        steps: ["请通过 https:// 地址访问本页面", "本地开发时 localhost 视为安全上下文，可直接使用"],
      },
      unsupported: {
        title: "浏览器不支持录音",
        steps: ["请升级到最新版 Chrome / Edge / Safari", "并确认通过 HTTPS 打开页面"],
      },
    } as Record<string, { title: string; steps: string[] }>,
  },

  minutes: {
    heading: "MINUTES · AI 纪要",
    decisions: "关键决议",
    actions: "待办行动项",
    needs: "核心诉求",
    risks: "风险",
    next: "下一步",
    ownerTbd: "待定",
    actionLine: "{owner}：{text}",
    dueWrap: "（{due}）",
  },

  speaker: {
    renameTitle: "点击修改说话人名字（改为已有名字可自动合并声纹）",
    saving: "保存中…",
    placeholder: "输入姓名",
    mergeInto: "或合并到已有说话人",
    mergeTo: "合并到「{name}」",
  },

  meetingDefaults: {
    title: "会议记录",
    translationLabel: "译文：",
    workspaceName: "{name} 的工作区",
    defaultKey: "默认 Agent Key",
  },

  notFound: {
    title: "页面不存在",
    body: "你访问的页面不存在或链接已失效。",
    home: "回到首页",
  },
};

export type Messages = typeof zh;
