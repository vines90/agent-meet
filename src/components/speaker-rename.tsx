"use client";

import { useEffect, useRef, useState } from "react";

const PALETTE = [
  "bg-teal-50 text-teal-800 border-teal-200",
  "bg-indigo-50 text-indigo-800 border-indigo-200",
  "bg-amber-50 text-amber-800 border-amber-200",
  "bg-rose-50 text-rose-800 border-rose-200",
  "bg-sky-50 text-sky-800 border-sky-200",
  "bg-violet-50 text-violet-800 border-violet-200",
];

export function speakerBadgeClass(speaker: string) {
  let hash = 0;
  for (let i = 0; i < speaker.length; i += 1) hash = (hash * 31 + speaker.charCodeAt(i)) >>> 0;
  return PALETTE[hash % PALETTE.length]!;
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
    return (
      <button
        type="button"
        onClick={() => setEditing(true)}
        disabled={saving}
        title="点击修改说话人名字（改为已有名字可自动合并声纹）"
        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium transition hover:opacity-85 ${speakerBadgeClass(speaker)}`}
      >
        <span>{saving ? "保存中…" : speaker}</span>
      </button>
    );
  }

  const mergeCandidates = existingSpeakers.filter((s) => s !== speaker);

  return (
    <span className="relative inline-flex items-center gap-1">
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
        className="w-28 rounded border border-teal-500 bg-white px-2 py-0.5 text-xs text-slate-900 outline-none"
        placeholder="输入姓名"
      />
      {mergeCandidates.length > 0 && (
        <span className="absolute left-0 top-7 z-30 flex min-w-40 flex-col rounded-lg border border-slate-200 bg-white p-1.5 shadow-lg">
          <span className="px-1.5 py-0.5 text-[10px] text-slate-400">或合并到已有说话人</span>
          {mergeCandidates.map((cand) => (
            <button
              key={cand}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                void commit(cand);
              }}
              className="rounded px-2 py-1 text-left text-xs text-slate-700 hover:bg-slate-100"
            >
              合并到「{cand}」
            </button>
          ))}
        </span>
      )}
    </span>
  );
}
