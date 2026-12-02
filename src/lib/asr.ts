import { createDeepSeek } from "@ai-sdk/deepseek";
import { generateText } from "ai";
import type { MeetingMinutes, MeetingTargetLang } from "@/db/schema";
import { AppError } from "@/lib/i18n/errors";
import type { Locale } from "@/lib/i18n/config";

export const TARGET_LANG_LABELS: Record<MeetingTargetLang, string> = {
  auto: "中英自动互译",
  zh: "简体中文",
  en: "English",
  es: "Español",
  ar: "العربية",
  ja: "日本語",
  de: "Deutsch",
  fr: "Français",
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const RETRYABLE = new Set([408, 429, 500, 502, 503, 504]);

export function detectSourceLang(text: string): "zh" | "other" {
  const cjk = (text.match(/[\u4e00-\u9fff]/g) ?? []).length;
  return cjk >= Math.max(2, Math.floor(text.replace(/\s+/g, "").length * 0.25)) ? "zh" : "other";
}

export async function transcribeWithDeepSeek(
  bytes: Uint8Array,
  opts: { filename?: string; contentType?: string } = {},
): Promise<{ text: string; durationMs: number }> {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) throw new AppError("asr_not_configured");
  if (bytes.byteLength === 0) return { text: "", durationMs: 0 };

  const base = (process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com").replace(/\/$/, "");
  const filename = opts.filename || "voice.wav";
  const contentType = opts.contentType || "audio/wav";

  let lastError: AppError = new AppError("asr_failed", { status: "?", detail: "" });
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const form = new FormData();
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    form.append("file", new Blob([copy], { type: contentType }), filename);

    let res: Response;
    try {
      res = await fetch(`${base}/v1/tools/asr`, {
        method: "POST",
        headers: { authorization: `Bearer ${apiKey}` },
        body: form,
        signal: AbortSignal.timeout(45_000),
      });
    } catch (err) {
      lastError = new AppError("asr_unreachable", {
        detail: err instanceof Error ? err.message : String(err),
      });
      await sleep(400 * (attempt + 1) ** 2);
      continue;
    }

    if (res.ok) {
      const payload = (await res.json()) as { text?: string; duration_ms?: number };
      return {
        text: typeof payload.text === "string" ? payload.text.trim() : "",
        durationMs: Math.max(0, Math.round(Number(payload.duration_ms) || 0)),
      };
    }

    const detail = (await res.text().catch(() => "")).slice(0, 200);
    lastError = new AppError("asr_failed", { status: res.status, detail: detail ? `: ${detail}` : "" });
    if (!RETRYABLE.has(res.status)) break;
    await sleep(600 * (attempt + 1) ** 2);
  }
  throw lastError;
}

export async function translateLines(
  texts: string[],
  targetLang: MeetingTargetLang,
  uiLang: Locale = "zh",
): Promise<(string | null)[]> {
  if (!texts.length) return [];
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) return texts.map(() => null);

  // 翻译方向由 targetLang 决定，与界面语言无关；提示词语言仅为让模型更稳定地遵循指令
  const instruction =
    uiLang === "en"
      ? targetLang === "auto"
        ? "You are a professional business-meeting interpreter. For each source line: if it is mainly Chinese, translate it into idiomatic, concise business English; if it is English or another foreign language, translate it into natural, fluent Simplified Chinese. Preserve proper nouns, model numbers, amounts and quantities."
        : `You are a professional business-meeting interpreter. Translate each source line into ${TARGET_LANG_LABELS[targetLang]} (if the line is already in the target language, return a concise polished version in the same language). Preserve proper nouns, model numbers, amounts and quantities.`
      : targetLang === "auto"
        ? "你是专业商务会议同声传译。对每条原文：如果主要是中文，则翻译成地道、简洁的商务英文；如果是英文或其他外语，则翻译成自然流畅的简体中文。保留专有名词、型号、金额与数量。"
        : `你是专业商务会议同声传译。将每条原文翻译成${TARGET_LANG_LABELS[targetLang]}（如果原文已经是目标语言，直接返回简洁润色后的同语言表达）。保留专有名词、型号、金额与数量。`;
  const jsonOnly =
    uiLang === "en"
      ? "Return only a JSON array of strings whose length exactly matches the input array. No explanations and no Markdown code fences."
      : "只返回 JSON 字符串数组，长度必须与输入数组完全一致，不要加任何解释或 Markdown 代码块。";

  const out: (string | null)[] = new Array(texts.length).fill(null);
  const BATCH = 20;

  try {
    const deepseek = createDeepSeek({
      apiKey,
      ...(process.env.DEEPSEEK_BASE_URL ? { baseURL: process.env.DEEPSEEK_BASE_URL } : {}),
    });
    const model = deepseek(process.env.DEEPSEEK_MODEL_FLASH ?? "deepseek-flash");

    for (let offset = 0; offset < texts.length; offset += BATCH) {
      const slice = texts.slice(offset, offset + BATCH);
      const { text: raw } = await generateText({
        model,
        temperature: 0.1,
        providerOptions: { deepseek: { thinking: { type: "disabled" } } },
        system: `${instruction}\n${jsonOnly}`,
        prompt: JSON.stringify(slice),
        abortSignal: AbortSignal.timeout(20_000),
      });

      const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
      const parsed = JSON.parse(cleaned);
      if (Array.isArray(parsed)) {
        for (let i = 0; i < slice.length; i += 1) {
          const v = parsed[i];
          out[offset + i] = typeof v === "string" && v.trim() ? v.trim() : null;
        }
      }
    }
  } catch {
    // 翻译降级不阻塞主流程
  }
  return out;
}

export async function generateMinutesFromTranscript(
  title: string,
  transcriptLines: string[],
  language: Locale = "zh",
): Promise<MeetingMinutes> {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) throw new AppError("deepseek_not_configured");

  const deepseek = createDeepSeek({
    apiKey,
    ...(process.env.DEEPSEEK_BASE_URL ? { baseURL: process.env.DEEPSEEK_BASE_URL } : {}),
  });
  const model = deepseek(process.env.DEEPSEEK_MODEL_FLASH ?? "deepseek-flash");

  const { text: raw } = await generateText({
    model,
    temperature: 0.2,
    providerOptions: { deepseek: { thinking: { type: "disabled" } } },
    system:
      (language === "en"
        ? "You are a professional business-meeting minutes analyst. Based strictly on the transcript, produce structured meeting minutes as JSON written in English (translate Chinese content into English; keep proper nouns, amounts and commitments faithful). Never invent names, amounts or commitments that do not appear in the transcript.\n" +
          "Return only a valid JSON object whose fields strictly include:\n"
        : "你是专业的商务会议纪要分析师。严格基于逐字稿生成结构化中文 JSON 纪要，禁止编造逐字稿中未出现的人名、金额或承诺。\n" +
          "只返回合法 JSON 对象，字段必须严格包含：\n") +
      '{"title":string,"summary":string,"decisions":string[],"actionItems":[{"text":string,"owner"?:string,"due"?:string,"evidenceTs"?:string}],"customerNeeds":string[],"risks":string[],"nextSteps":string[]}',
    prompt:
      language === "en"
        ? `Meeting title: ${title}\n\nTranscript:\n${transcriptLines.join("\n").slice(0, 60_000)}`
        : `会议标题：${title}\n\n逐字稿：\n${transcriptLines.join("\n").slice(0, 60_000)}`,
    abortSignal: AbortSignal.timeout(45_000),
  });

  const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const parsed = JSON.parse(cleaned) as Partial<MeetingMinutes>;
  return {
    title: typeof parsed.title === "string" && parsed.title.trim() ? parsed.title.trim() : title,
    summary: typeof parsed.summary === "string" ? parsed.summary.trim() : "",
    decisions: Array.isArray(parsed.decisions) ? parsed.decisions.map(String) : [],
    actionItems: Array.isArray(parsed.actionItems)
      ? parsed.actionItems.map((a) => ({
          text: String((a as { text?: unknown }).text ?? ""),
          owner: (a as { owner?: unknown }).owner ? String((a as { owner?: unknown }).owner) : undefined,
          due: (a as { due?: unknown }).due ? String((a as { due?: unknown }).due) : undefined,
          evidenceTs: (a as { evidenceTs?: unknown }).evidenceTs
            ? String((a as { evidenceTs?: unknown }).evidenceTs)
            : undefined,
        }))
      : [],
    customerNeeds: Array.isArray(parsed.customerNeeds) ? parsed.customerNeeds.map(String) : [],
    risks: Array.isArray(parsed.risks) ? parsed.risks.map(String) : [],
    nextSteps: Array.isArray(parsed.nextSteps) ? parsed.nextSteps.map(String) : [],
  };
}
