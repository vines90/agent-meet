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
import { useI18n } from "@/lib/i18n/client";
import { fmt, speakerLabel } from "@/lib/i18n";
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

const LANG_ORDER = ["auto", "zh", "en", "ja", "es", "de", "fr"] as const;

function formatMs(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

export function LiveRecorder({
  initialMeeting,
  initialSegments,
}: {
  initialMeeting: LiveMeetingData;
  initialSegments: LiveSegment[];
}) {
  const { lang, t } = useI18n();
  const r = t.recorder;
  const hints = t.capture.hints;
  const permissionHintFor = (code: string | null) => (code ? hints[code] : undefined);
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

      const cap = await startAudioCapture(
        captureMode,
        (pcm, lv) => {
          setLevel(Math.min(1, lv * 6));
          seg.push(pcm, lv);
        },
        lang,
      );

      captureRef.current = cap;
      segmenterRef.current = seg;
      stoppedRef.current = false;
      setRecording(true);

      void drainLiveChunks(meeting.shareToken, lang, {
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
      setError(err instanceof Error ? err.message : r.startError);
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
        headers: { "x-locale": lang },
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
      headers: { "Content-Type": "application/json", "x-locale": lang },
      body: JSON.stringify({ translateEnabled: nextTranslate, targetLang: nextLang }),
    });
    if (nextTranslate && segments.length > 0) {
      setRetranslating(true);
      try {
        const res = await fetch(`/api/live/${encodeURIComponent(meeting.shareToken)}/translate`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-locale": lang },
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
      headers: { "Content-Type": "application/json", "x-locale": lang },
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
        headers: { "Content-Type": "application/json", "x-locale": lang },
        body: JSON.stringify({ language: lang }),
      });
      const data = (await res.json()) as { minutes?: MeetingMinutes; error?: string };
      if (!res.ok) throw new Error(data.error ?? r.minutesFailed);
      if (data.minutes) setMeeting((m) => ({ ...m, minutes: data.minutes! }));
    } catch (err) {
      setError(err instanceof Error ? err.message : r.minutesFailed);
    } finally {
      setGeneratingMinutes(false);
    }
  }

  function exportMarkdown() {
    const lines: string[] = [`# ${meeting.title}`, ""];
    if (meeting.minutes) {
      lines.push(`## ${r.exportMinutes}`, "", meeting.minutes.summary, "");
      if (meeting.minutes.decisions.length > 0) {
        lines.push(`### ${r.exportDecisions}`, ...meeting.minutes.decisions.map((d) => `- ${d}`), "");
      }
      if (meeting.minutes.actionItems.length > 0) {
        lines.push(
          `### ${r.exportActions}`,
          ...meeting.minutes.actionItems.map((a) => `- **${a.owner ?? r.ownerTbd}**: ${a.text}${a.due ? ` (${a.due})` : ""}`),
          "",
        );
      }
    }
    lines.push(`## ${r.exportTranscript}`, "");
    for (const s of segments) {
      lines.push(`**[${formatMs(s.startMs)}] ${speakerLabel(s.speaker, lang)}**: ${s.text}`);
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
                  ? r.statusMix
                  : r.statusMic
                : isEnded
                  ? r.statusEnded
                  : r.statusReady}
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
                {fmt(r.queue, { n: pending })}
              </span>
            )}
            <button
              type="button"
              onClick={copyShareLink}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#3A3C44] px-3 py-1.5 text-[12px] text-[#B4B6AF] transition-colors hover:border-graphite hover:text-bone"
            >
              {copiedLink ? <Check className="h-3 w-3 text-lime" /> : <Copy className="h-3 w-3" />}
              {copiedLink ? r.copied : r.shareLink}
            </button>
            <button
              type="button"
              onClick={exportMarkdown}
              disabled={segments.length === 0}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#3A3C44] px-3 py-1.5 text-[12px] text-[#B4B6AF] transition-colors hover:border-graphite hover:text-bone disabled:opacity-40"
            >
              <Download className="h-3 w-3" />
              {r.export}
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
                  {r.modeMic}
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
                  {r.modeMix}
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
                  {r.start}
                </button>
                {micPermission === "denied" && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-700/60 bg-amber-950/40 px-2.5 py-1 text-[11px] text-amber-300">
                    <MicOff className="h-3 w-3" />
                    {r.micBlocked}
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
                  {r.stop}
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
              {generatingMinutes ? r.generating : meeting.minutes ? r.regenMinutes : r.genMinutes}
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
              {r.liveTranslate}
            </label>
            {meeting.translateEnabled && (
              <select
                value={meeting.targetLang}
                onChange={(e) => void updateLang(true, e.target.value)}
                disabled={retranslating}
                className="rounded-full border border-[#3A3C44] bg-[#0C0D10] px-2.5 py-1 text-[11.5px] text-[#B4B6AF] outline-none"
              >
                {LANG_ORDER.map((v) => (
                  <option key={v} value={v}>
                    {r.langOptions[v]}
                  </option>
                ))}
              </select>
            )}
            {retranslating && <span className="text-[11px] text-lime">{r.translating}</span>}
          </div>
        </div>

        {error && (
          <div className="mt-3 rounded-lg border border-red-900/60 bg-red-950/40 p-3.5">
            <div className="flex items-start gap-2.5">
              <MicOff className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-red-300">
                  {permissionHintFor(errorCode)?.title ?? r.startFailed}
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
                    {r.retry}
                  </button>
                  {errorCode === "mic-denied" && (
                    <a
                      href={r.helpUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-red-900/60 px-2.5 py-1 text-[11.5px] text-red-300 hover:bg-red-950/60"
                    >
                      <HelpCircle className="h-3 w-3" />
                      {r.permHelp}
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
                      {r.switchToMic}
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
            {r.transcript}
            <span className="ml-2 text-graphite" style={{ fontFamily: "var(--st-font-mono)" }}>
              {segments.length}
            </span>
          </h2>
          <span className="text-[11px] text-graphite">{r.renameHint}</span>
        </div>

        {segments.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-[13px] text-graphite">
              {recording
                ? r.emptyRecording
                : r.emptyIdle}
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
