"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Copy,
  Download,
  Headphones,
  HelpCircle,
  Languages,
  Mic,
  MicOff,
  RotateCw,
  Sparkles,
  Square,
  Volume2,
} from "lucide-react";
import type { MeetingMinutes } from "@/db/schema";
import {
  CaptureError,
  PauseSegmenter,
  startAudioCapture,
  type AudioCapture,
  type CaptureMode,
} from "@/lib/audio-capture";
import { drainLiveChunks, enqueueChunk, type LiveSegment } from "@/lib/upload-queue";
import { SpeakerRenameBadge } from "./speaker-rename";
import { MinutesCard } from "./minutes-card";

export type LiveMeetingData = {
  id: string;
  title: string;
  status: string;
  shareToken: string;
  translateEnabled: boolean;
  targetLang: string;
  durationMs: number;
  segmentCount: number;
  minutes: MeetingMinutes | null;
};

const LANG_OPTIONS = [
  { value: "auto", label: "中英自动互译" },
  { value: "zh", label: "全部译成中文" },
  { value: "en", label: "全部译成英文" },
  { value: "ja", label: "全部译成日语" },
  { value: "es", label: "全部译成西语" },
  { value: "de", label: "全部译成德语" },
  { value: "fr", label: "全部译成法语" },
];

function formatMs(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

const HINTS: Record<string, { title: string; steps?: string[] }> = {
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
};

function permissionHintFor(code: string | null) {
  return code ? HINTS[code] : undefined;
}

export function LiveRecorder({
  initialMeeting,
  initialSegments,
}: {
  initialMeeting: LiveMeetingData;
  initialSegments: LiveSegment[];
}) {
  const [meeting, setMeeting] = useState<LiveMeetingData>(initialMeeting);
  const [segments, setSegments] = useState<LiveSegment[]>(initialSegments);
  const [captureMode, setCaptureMode] = useState<CaptureMode>("mic");
  const [recording, setRecording] = useState(false);
  const [level, setLevel] = useState(0);
  const [pending, setPending] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [elapsedMs, setElapsedMs] = useState(initialMeeting.durationMs);
  const [generatingMinutes, setGeneratingMinutes] = useState(false);
  const [retranslating, setRetranslating] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [errorCode, setErrorCode] = useState<string | null>(null);

  const captureRef = useRef<AudioCapture | null>(null);
  const segmenterRef = useRef<PauseSegmenter | null>(null);
  const stoppedRef = useRef(true);
  const seqRef = useRef(initialSegments.reduce((m, s) => Math.max(m, s.seq), 0));
  const optsRef = useRef({
    translateEnabled: initialMeeting.translateEnabled,
    targetLang: initialMeeting.targetLang,
  });
  const bottomRef = useRef<HTMLDivElement | null>(null);

  // 录音前预检：若麦克风权限已被永久拒绝，提前给出指引，避免用户点了才失败
  const [micPermission, setMicPermission] = useState<PermissionState | null>(null);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (!navigator.permissions?.query) return;
        const status = await navigator.permissions.query({ name: "microphone" as PermissionName });
        if (cancelled) return;
        setMicPermission(status.state);
        status.onchange = () => setMicPermission(status.state);
      } catch {
        // 部分浏览器不支持 microphone 权限查询，忽略
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    optsRef.current = {
      translateEnabled: meeting.translateEnabled,
      targetLang: meeting.targetLang,
    };
  }, [meeting.translateEnabled, meeting.targetLang]);

  useEffect(() => {
    if (!recording) return;
    const t = setInterval(() => setElapsedMs((e) => e + 1000), 1000);
    return () => clearInterval(t);
  }, [recording]);

  // 合并增量返回的段落（去重并更新异步补齐的翻译）
  const mergeSegments = useCallback((incoming: LiveSegment[]) => {
    setSegments((prev) => {
      const map = new Map<number, LiveSegment>();
      for (const s of prev) map.set(s.seq, s);
      for (const s of incoming) map.set(s.seq, s);
      return Array.from(map.values()).sort((a, b) => a.seq - b.seq);
    });
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 80);
  }, []);

  const existingSpeakers = useMemo(() => {
    const set = new Set<string>();
    for (const s of segments) if (s.speaker) set.add(s.speaker);
    return Array.from(set);
  }, [segments]);

  async function startRec() {
    if (recording || meeting.status === "ended") return;
    setError(null);
    setErrorCode(null);
    try {
      const seg = new PauseSegmenter((wav, startMs) => {
        seqRef.current += 1;
        const seq = seqRef.current;
        void enqueueChunk({ token: meeting.shareToken, seq, startMs, wav });
      }, elapsedMs);

      const cap = await startAudioCapture(captureMode, (pcm, lv) => {
        setLevel(Math.min(1, lv * 6));
        seg.push(pcm, lv);
      });

      captureRef.current = cap;
      segmenterRef.current = seg;
      stoppedRef.current = false;
      setRecording(true);

      void drainLiveChunks(meeting.shareToken, {
        onSegments: mergeSegments,
        onError: (msg) => setError(msg),
        onPending: setPending,
        onEnded: () => {
          setMeeting((m) => ({ ...m, status: "ended" }));
          void stopRec(false);
        },
        getOptions: () => optsRef.current,
        stopped: () => stoppedRef.current,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "启动录音失败");
      setErrorCode(err instanceof CaptureError ? err.code : "unknown");
    }
  }

  async function stopRec(endMeeting = true) {
    stoppedRef.current = true;
    segmenterRef.current?.flush();
    await captureRef.current?.stop();
    captureRef.current = null;
    segmenterRef.current = null;
    setRecording(false);
    setLevel(0);

    if (endMeeting) {
      const res = await fetch(`/api/live/${encodeURIComponent(meeting.shareToken)}/stop`, {
        method: "POST",
      });
      if (res.ok) {
        setMeeting((m) => ({ ...m, status: "ended" }));
      }
    }
  }

  async function updateLang(nextTranslate: boolean, nextLang: string) {
    setMeeting((m) => ({ ...m, translateEnabled: nextTranslate, targetLang: nextLang }));
    await fetch(`/api/live/${encodeURIComponent(meeting.shareToken)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ translateEnabled: nextTranslate, targetLang: nextLang }),
    });
    if (nextTranslate && segments.length > 0) {
      setRetranslating(true);
      try {
        const res = await fetch(`/api/live/${encodeURIComponent(meeting.shareToken)}/translate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ targetLang: nextLang }),
        });
        if (res.ok) {
          const data = (await res.json()) as { segments?: LiveSegment[] };
          if (data.segments) setSegments(data.segments);
        }
      } finally {
        setRetranslating(false);
      }
    }
  }

  async function handleRenameSpeaker(from: string, to: string) {
    const res = await fetch(`/api/live/${encodeURIComponent(meeting.shareToken)}/speakers`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ from, to }),
    });
    if (res.ok) {
      setSegments((prev) => prev.map((s) => (s.speaker === from ? { ...s, speaker: to } : s)));
    }
  }

  async function handleGenerateMinutes() {
    setGeneratingMinutes(true);
    setError(null);
    try {
      const res = await fetch(`/api/live/${encodeURIComponent(meeting.shareToken)}/minutes`, {
        method: "POST",
      });
      const data = (await res.json()) as { minutes?: MeetingMinutes; error?: string };
      if (!res.ok) throw new Error(data.error ?? "生成纪要失败");
      if (data.minutes) setMeeting((m) => ({ ...m, minutes: data.minutes! }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "生成纪要失败");
    } finally {
      setGeneratingMinutes(false);
    }
  }

  function exportMarkdown() {
    const lines: string[] = [`# ${meeting.title}`, ""];
    if (meeting.minutes) {
      lines.push("## 会议纪要", "", meeting.minutes.summary, "");
      if (meeting.minutes.decisions.length > 0) {
        lines.push("### 关键决议", ...meeting.minutes.decisions.map((d) => `- ${d}`), "");
      }
      if (meeting.minutes.actionItems.length > 0) {
        lines.push(
          "### 待办行动项",
          ...meeting.minutes.actionItems.map((a) => `- **${a.owner ?? "待定"}**：${a.text}${a.due ? ` (${a.due})` : ""}`),
          "",
        );
      }
    }
    lines.push("## 完整逐字稿", "");
    for (const s of segments) {
      lines.push(`**[${formatMs(s.startMs)}] ${s.speaker ?? "说话人"}**：${s.text}`);
      if (s.translation) lines.push(`> ${s.translation}`);
      lines.push("");
    }
    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${meeting.title.replace(/[^\w\u4e00-\u9fa5-]+/g, "_")}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function copyShareLink() {
    void navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  }

  const isEnded = meeting.status === "ended";

  return (
    <div className="space-y-4">
      {/* 顶部控制栏 */}
      <div className="rounded-xl border border-[#2E3038] bg-[#1F2027] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <span
                className={`inline-block h-2 w-2 rounded-full ${
                  recording ? "animate-pulse bg-lime" : isEnded ? "bg-graphite" : "bg-lime"
                }`}
              />
              <h1 className="st-display truncate text-[24px] leading-tight text-bone">
                {meeting.title}
              </h1>
            </div>
            <p className="mt-1 text-[12px] text-graphite">
              {recording
                ? captureMode === "mix"
                  ? "双路混录中（麦克风 + 标签页音频）· Agent 可通过 MCP 实时读取"
                  : "麦克风录音中 · Agent 可通过 MCP 实时读取"
                : isEnded
                  ? "会议已结束"
                  : "就绪 · 开始录音后 Agent 可实时同步阅读逐字稿"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded-md bg-[#0C0D10] px-2.5 py-1 text-[12px] text-lime"
              style={{ fontFamily: "var(--st-font-mono)" }}
            >
              {formatMs(elapsedMs)}
            </span>
            {pending > 0 && (
              <span className="rounded-md bg-lime/12 px-2.5 py-1 text-[11px] text-lime">
                队列 {pending}
              </span>
            )}
            <button
              type="button"
              onClick={copyShareLink}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#3A3C44] px-3 py-1.5 text-[12px] text-[#B4B6AF] transition-colors hover:border-graphite hover:text-bone"
            >
              {copiedLink ? <Check className="h-3 w-3 text-lime" /> : <Copy className="h-3 w-3" />}
              {copiedLink ? "已复制" : "录音链接"}
            </button>
            <button
              type="button"
              onClick={exportMarkdown}
              disabled={segments.length === 0}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#3A3C44] px-3 py-1.5 text-[12px] text-[#B4B6AF] transition-colors hover:border-graphite hover:text-bone disabled:opacity-40"
            >
              <Download className="h-3 w-3" />
              导出
            </button>
          </div>
        </div>

        {/* 采集模式 + 主操作 + 翻译 */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#2E3038] pt-4">
          <div className="flex flex-wrap items-center gap-2">
            {!recording && !isEnded && (
              <div className="inline-flex rounded-full border border-[#3A3C44] p-0.5 text-[12px]">
                <button
                  type="button"
                  onClick={() => setCaptureMode("mic")}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 transition-colors ${
                    captureMode === "mic"
                      ? "bg-bone font-medium text-void"
                      : "text-[#B4B6AF] hover:text-bone"
                  }`}
                >
                  <Mic className="h-3 w-3" />
                  仅麦克风
                </button>
                <button
                  type="button"
                  onClick={() => setCaptureMode("mix")}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 transition-colors ${
                    captureMode === "mix"
                      ? "bg-bone font-medium text-void"
                      : "text-[#B4B6AF] hover:text-bone"
                  }`}
                >
                  <Headphones className="h-3 w-3" />
                  双路混录
                </button>
              </div>
            )}

            {!isEnded && !recording && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={startRec}
                  className="inline-flex items-center gap-1.5 rounded-full bg-lime px-4 py-2 text-[13px] font-semibold text-void transition-opacity hover:opacity-88"
                >
                  <Mic className="h-3.5 w-3.5" />
                  开始录音
                </button>
                {micPermission === "denied" && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-700/60 bg-amber-950/40 px-2.5 py-1 text-[11px] text-amber-300">
                    <MicOff className="h-3 w-3" />
                    麦克风权限已阻止
                  </span>
                )}
              </div>
            )}

            {recording && (
              <>
                <button
                  type="button"
                  onClick={() => void stopRec(true)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-red-700"
                >
                  <Square className="h-3 w-3 fill-current" />
                  结束会议
                </button>
                <div className="flex items-center gap-2 pl-1">
                  <Volume2 className="h-3.5 w-3.5 text-lime" />
                  <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[#2E3038]">
                    <div
                      className="h-full bg-lime transition-all duration-75"
                      style={{ width: `${Math.round(level * 100)}%` }}
                    />
                  </div>
                </div>
              </>
            )}

            <button
              type="button"
              onClick={handleGenerateMinutes}
              disabled={generatingMinutes || segments.length === 0}
              className="inline-flex items-center gap-1.5 rounded-full border border-lime/40 bg-lime/10 px-3 py-2 text-[12px] font-medium text-lime transition-colors hover:bg-lime/18 disabled:opacity-40"
            >
              <Sparkles className="h-3 w-3" />
              {generatingMinutes ? "生成中…" : meeting.minutes ? "重新生成纪要" : "生成纪要"}
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] text-[#B4B6AF]">
              <input
                type="checkbox"
                checked={meeting.translateEnabled}
                onChange={(e) => void updateLang(e.target.checked, meeting.targetLang)}
                className="h-3.5 w-3.5 rounded border-[#3A3C44] bg-[#0C0D10] accent-lime"
              />
              <Languages className="h-3 w-3" />
              实时翻译
            </label>
            {meeting.translateEnabled && (
              <select
                value={meeting.targetLang}
                onChange={(e) => void updateLang(true, e.target.value)}
                disabled={retranslating}
                className="rounded-full border border-[#3A3C44] bg-[#0C0D10] px-2.5 py-1 text-[11.5px] text-[#B4B6AF] outline-none"
              >
                {LANG_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            )}
            {retranslating && <span className="text-[11px] text-lime">翻译中…</span>}
          </div>
        </div>

        {error && (
          <div className="mt-3 rounded-lg border border-red-900/60 bg-red-950/40 p-3.5">
            <div className="flex items-start gap-2.5">
              <MicOff className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-red-300">
                  {permissionHintFor(errorCode)?.title ?? "录音启动失败"}
                </p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-red-200/80">{error}</p>

                {permissionHintFor(errorCode)?.steps && (
                  <ol className="mt-2 list-inside list-decimal space-y-1 text-[11.5px] leading-relaxed text-red-200/70">
                    {permissionHintFor(errorCode)!.steps!.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ol>
                )}

                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setErrorCode(null);
                      void startRec();
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-lime px-2.5 py-1 text-[11.5px] font-semibold text-void hover:opacity-88"
                  >
                    <RotateCw className="h-3 w-3" />
                    重新尝试
                  </button>
                  {errorCode === "mic-denied" && (
                    <a
                      href="https://support.google.com/chrome/answer/2693767"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-red-900/60 px-2.5 py-1 text-[11.5px] text-red-300 hover:bg-red-950/60"
                    >
                      <HelpCircle className="h-3 w-3" />
                      权限帮助
                    </a>
                  )}
                  {(errorCode === "display-no-audio" || errorCode === "display-denied") && (
                    <button
                      type="button"
                      onClick={() => {
                        setCaptureMode("mic");
                        setError(null);
                        setErrorCode(null);
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-red-900/60 px-2.5 py-1 text-[11.5px] text-red-300 hover:bg-red-950/60"
                    >
                      <Mic className="h-3 w-3" />
                      改用仅麦克风
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 纪要卡片 */}
      {meeting.minutes && <MinutesCard minutes={meeting.minutes} />}

      {/* 逐字稿流 */}
      <div className="overflow-hidden rounded-xl border border-[#2E3038]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2E3038] px-5 py-3.5">
          <h2 className="text-[13px] font-medium text-bone">
            逐字稿
            <span className="ml-2 text-graphite" style={{ fontFamily: "var(--st-font-mono)" }}>
              {segments.length}
            </span>
          </h2>
          <span className="text-[11px] text-graphite">点说话人标签可改名或合并</span>
        </div>

        {segments.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-[13px] text-graphite">
              {recording
                ? "正在收音，说完一句停顿片刻就会出现转写与译文…"
                : "点击「开始录音」开始采集会议声音"}
            </p>
          </div>
        ) : (
          <div>
            {segments.map((seg) => (
              <div
                key={seg.seq}
                className="border-b border-[#2E3038] px-5 py-4 transition-colors last:border-b-0 hover:bg-[#1A1B21]"
              >
                <div className="mb-2 flex items-center gap-2.5">
                  <SpeakerRenameBadge
                    speaker={seg.speaker ?? "说话人1"}
                    existingSpeakers={existingSpeakers}
                    onRename={handleRenameSpeaker}
                  />
                  <span
                    className="text-[10.5px] text-graphite"
                    style={{ fontFamily: "var(--st-font-mono)" }}
                  >
                    {formatMs(seg.startMs)}
                  </span>
                </div>
                <p className="text-[13.5px] leading-[1.75] text-bone">{seg.text}</p>
                {seg.translation && (
                  <p className="mt-1.5 text-[13.5px] leading-[1.75] text-lime/85">
                    {seg.translation}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
