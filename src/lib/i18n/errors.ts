import { DEFAULT_LOCALE, fmt, type Locale } from "./config";

/**
 * 服务端错误目录。
 * 业务层抛 AppError(code, params)，message 默认是中文（兼容日志与旧调用方），
 * 路由层再用 localizeError(err, lang) 输出对应语言给前端 / MCP 客户端。
 */
export const ERROR_MESSAGES = {
  unauthorized: { zh: "未登录", en: "Not signed in" },
  meeting_not_found: { zh: "会议不存在", en: "Meeting not found" },
  link_invalid: { zh: "会议链接无效", en: "Invalid meeting link" },
  link_expired: { zh: "会议链接无效或已过期", en: "Invalid or expired meeting link" },
  meeting_ended_write: {
    zh: "会议已结束，无法继续写入",
    en: "This meeting has ended and can no longer accept audio",
  },
  meeting_ended_recording: { zh: "这场会议已结束录音", en: "Recording for this meeting has ended" },
  missing_audio: { zh: "缺少音频文件 file", en: "Missing audio file field `file`" },
  transcribe_failed: { zh: "转写失败", en: "Transcription failed" },
  minutes_failed: { zh: "纪要生成失败", en: "Failed to generate minutes" },
  translate_failed: { zh: "翻译失败", en: "Translation failed" },
  speaker_params: { zh: "缺少 from 或 to 参数", en: "Missing `from` or `to` parameter" },
  rename_failed: { zh: "改名失败", en: "Failed to rename speaker" },
  speaker_name_required: { zh: "请输入新的说话人名称", en: "Enter a new speaker name" },
  invalid_email: { zh: "请输入有效的邮箱地址", en: "Enter a valid email address" },
  password_short: { zh: "密码至少需要 6 位字符", en: "Password must be at least 6 characters" },
  email_taken: { zh: "该邮箱已注册", en: "This email is already registered" },
  register_failed: { zh: "注册失败", en: "Sign-up failed" },
  login_failed: { zh: "登录失败", en: "Sign-in failed" },
  bad_credentials: { zh: "邮箱或密码错误", en: "Incorrect email or password" },
  no_workspace: { zh: "未找到关联工作区", en: "No workspace found for this account" },
  invalid_webhook_url: {
    zh: "请输入有效的 http(s) Webhook URL",
    en: "Enter a valid http(s) webhook URL",
  },
  create_failed: { zh: "创建失败", en: "Failed to create" },
  no_transcript: {
    zh: "这场会议还没有逐字稿内容",
    en: "This meeting has no transcript yet",
  },
  asr_not_configured: {
    zh: "语音识别未配置（DEEPSEEK_API_KEY）",
    en: "Speech recognition is not configured (DEEPSEEK_API_KEY)",
  },
  asr_unreachable: {
    zh: "连不上语音识别服务：{detail}",
    en: "Cannot reach the speech recognition service: {detail}",
  },
  asr_failed: {
    zh: "语音识别失败（HTTP {status}）{detail}",
    en: "Speech recognition failed (HTTP {status}){detail}",
  },
  deepseek_not_configured: { zh: "未配置 DEEPSEEK_API_KEY", en: "DEEPSEEK_API_KEY is not configured" },
  no_meetings: {
    zh: "当前工作区还没有任何会议记录，请先调用 meeting_start 创建。",
    en: "This workspace has no meetings yet. Call meeting_start to create one first.",
  },
  mcp_unauthorized: {
    zh: "未授权：请在 Authorization Header 中传入 Bearer am_live_... API Key",
    en: "Unauthorized: pass a Bearer am_live_... API key in the Authorization header",
  },
  mcp_invalid_json: { zh: "无效的 JSON 请求体", en: "Invalid JSON request body" },
  mcp_unknown_resource: { zh: "未知资源：{uri}", en: "Unknown resource: {uri}" },
  mcp_unknown_tool: { zh: "未知工具：{name}", en: "Unknown tool: {name}" },
  mcp_unsupported_method: { zh: "不支持的方法：{method}", en: "Unsupported method: {method}" },
  tool_failed: { zh: "工具调用失败", en: "Tool call failed" },
  card_load_failed: { zh: "卡片资源加载失败", en: "Failed to load card resource" },
} as const satisfies Record<string, Record<Locale, string>>;

export type ErrorCode = keyof typeof ERROR_MESSAGES;

export function errorText(
  code: ErrorCode,
  lang: Locale,
  params?: Record<string, string | number>,
): string {
  return fmt(ERROR_MESSAGES[code][lang], params);
}

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly params?: Record<string, string | number>;

  constructor(code: ErrorCode, params?: Record<string, string | number>) {
    super(errorText(code, DEFAULT_LOCALE, params));
    this.name = "AppError";
    this.code = code;
    this.params = params;
  }
}

/** 把任意异常转成目标语言的可读文案；非 AppError 使用 fallback 错误码 */
export function localizeError(err: unknown, lang: Locale, fallback: ErrorCode): string {
  if (err instanceof AppError) return errorText(err.code, lang, err.params);
  return errorText(fallback, lang);
}
