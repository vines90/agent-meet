"use client";

import { useEffect, useRef, useState } from "react";

const BADGE_STYLES = [
  { bg: "rgba(200,255,46,0.14)", fg: "#C8FF2E", border: "rgba(200,255,46,0.35)" },
  { bg: "rgba(244,245,240,0.10)", fg: "#F4F5F0", border: "rgba(244,245,240,0.28)" },
  { bg: "rgba(138,141,148,0.16)", fg: "#B4B6AF", border: "rgba(138,141,148,0.38)" },
];

export function speakerBadgeStyle(speaker: string) {
  let hash = 0;
  for (let i = 0; i < speaker.length; i += 1) hash = (hash * 31 + speaker.charCodeAt(i)) >>> 0;
  return BADGE_STYLES[hash % BADGE_STYLES.length]!;
}

export function SpeakerRenameBadge({
  speaker,
  existingSpeakers,
  onRename,
}: {
  speaker: string;
  existingSpeakers: string[];
  onRename: (from: string, to: string) => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(speaker);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setValue(speaker);
  }, [speaker]);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  async function commit(target?: string) {
    const next = (target ?? value).trim();
    setEditing(false);
    if (!next || next === speaker) {
      setValue(speaker);
      return;
    }
    setSaving(true);
    try {
      await onRename(speaker, next);
    } finally {
      setSaving(false);
    }
  }

  if (!editing) {
    const s = speakerBadgeStyle(speaker);
    return (
      <button
        type="button"
        onClick={() => setEditing(true)}
        disabled={saving}
        title="点击修改说话人名字（改为已有名字可自动合并声纹）"
        className="inline-flex items-center rounded px-2 py-0.5 text-[11px] font-medium transition-opacity hover:opacity-80"
        style={{
          background: s.bg,
          color: s.fg,
          border: `1px solid ${s.border}`,
          fontFamily: "var(--st-font-mono)",
          letterSpacing: "0.04em",
        }}
      >
        {saving ? "保存中…" : speaker}
      </button>
    );
  }

  const mergeCandidates = existingSpeakers.filter((s) => s !== speaker);

  return (
    <span className="relative inline-flex items-center">
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            void commit();
          } else if (e.key === "Escape") {
            setEditing(false);
            setValue(speaker);
          }
        }}
        onBlur={() => void commit()}
        className="w-28 rounded border border-lime bg-[#0C0D10] px-2 py-0.5 text-[11px] text-bone outline-none"
        placeholder="输入姓名"
      />
      {mergeCandidates.length > 0 && (
        <span className="absolute left-0 top-7 z-30 flex min-w-40 flex-col rounded-lg border border-[#3A3C44] bg-[#1F2027] p-1.5 shadow-xl">
          <span className="px-1.5 py-0.5 text-[10px] text-graphite">或合并到已有说话人</span>
          {mergeCandidates.map((cand) => (
            <button
              key={cand}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                void commit(cand);
              }}
              className="rounded px-2 py-1 text-left text-[11px] text-[#B4B6AF] hover:bg-[#2A2C33] hover:text-bone"
            >
              合并到「{cand}」
            </button>
          ))}
        </span>
      )}
    </span>
  );
}
