"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n/client";
import { fmt, type Locale, type Messages } from "@/lib/i18n";
import { ExternalLink, Plus, Sparkles, Trash2 } from "lucide-react";

type MeetingItem = {
  id: string;
  title: string;
  status: string;
  shareToken: string;
  liveUrl: string;
  durationMs: number;
  segmentCount: number;
  minutes: unknown;
  startedAt: string;
};

function fmtDur(ms: number, d: Messages["dashboard"]) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(s / 60);
  return m > 0 ? fmt(d.dur, { m, s: s % 60 }) : fmt(d.durSec, { s });
}

export default function DashboardPage() {
  const { lang, t, href } = useI18n();
  const d = t.dashboard;
  const [meetings, setMeetings] = useState<MeetingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [creating, setCreating] = useState(false);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/meetings");
    if (res.ok) {
      const data = (await res.json()) as { meetings: MeetingItem[] };
      setMeetings(data.meetings);
    }
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  async function createMeeting(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/meetings", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-locale": lang },
        body: JSON.stringify({
          title: title.trim() || undefined,
          translateEnabled: true,
          targetLang: "auto",
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { meeting: MeetingItem };
        setTitle("");
        setMeetings((prev) => [data.meeting, ...prev]);
        window.open(href(`/live/${data.meeting.shareToken}`), "_blank", "noopener,noreferrer");
      }
    } finally {
      setCreating(false);
    }
  }

  async function remove(id: string) {
    if (!confirm(d.confirmDelete)) return;
    await fetch(`/api/meetings/${id}`, { method: "DELETE" });
    setMeetings((prev) => prev.filter((m) => m.id !== id));
  }

  return (
    <div className="space-y-9">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#2E3038] pb-7">
        <div>
          <h1 className="st-display text-[32px] leading-tight text-bone">{d.title}</h1>
          <p className="mt-1.5 text-[12.5px] text-graphite">
            {d.sub}
          </p>
        </div>

        <form onSubmit={createMeeting} className="flex items-center gap-2">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={d.titlePlaceholder}
            className="w-52 rounded-lg border border-[#3A3C44] bg-[#1F2027] px-3 py-2 text-[13px] text-bone outline-none transition-colors placeholder:text-graphite/60 focus:border-lime"
          />
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center gap-1.5 rounded-full bg-lime px-4 py-2 text-[13px] font-semibold text-void transition-opacity hover:opacity-88 disabled:opacity-45"
          >
            <Plus className="h-3.5 w-3.5" />
            {creating ? d.creating : d.create}
          </button>
        </form>
      </div>

      {loading ? (
        <div className="rounded-xl border border-[#2E3038] px-6 py-14 text-center text-[13px] text-graphite">
          {d.loading}
        </div>
      ) : meetings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#3A3C44] px-6 py-16 text-center">
          <p className="st-display text-[22px] text-bone">{d.emptyTitle}</p>
          <p className="mx-auto mt-2 max-w-[26em] text-[12.5px] leading-[1.7] text-graphite">
            {d.emptyBody}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#2E3038]">
          {meetings.map((m) => (
            <div
              key={m.id}
              className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2E3038] px-5 py-4 last:border-b-0 transition-colors hover:bg-[#1A1B21]"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      m.status === "recording" ? "animate-pulse bg-lime" : "bg-graphite"
                    }`}
                  />
                  <Link
                    href={href(`/meetings/${m.id}`)}
                    className="truncate text-[14px] font-medium text-bone hover:text-lime"
                  >
                    {m.title}
                  </Link>
                  {Boolean(m.minutes) && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-lime px-2 py-0.5 text-[10px] font-semibold text-void">
                      <Sparkles className="h-2.5 w-2.5" />
                      {d.hasMinutes}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-[11.5px] text-graphite" style={{ fontFamily: "var(--st-font-mono)" }}>
                  {new Date(m.startedAt).toLocaleString(lang === "zh" ? "zh-CN" : "en-US")} · {fmt(d.segments, { n: m.segmentCount })} ·{" "}
                  {fmtDur(m.durationMs, d)}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={href(`/live/${m.shareToken}`)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-lime/40 bg-lime/10 px-3 py-1.5 text-[12px] font-medium text-lime transition-colors hover:bg-lime/18"
                >
                  <ExternalLink className="h-3 w-3" />
                  {d.livePage}
                </a>
                <Link
                  href={href(`/meetings/${m.id}`)}
                  className="rounded-full border border-[#3A3C44] px-3 py-1.5 text-[12px] text-[#B4B6AF] transition-colors hover:border-graphite hover:text-bone"
                >
                  {d.detail}
                </Link>
                <button
                  type="button"
                  onClick={() => void remove(m.id)}
                  className="rounded-full p-2 text-graphite transition-colors hover:bg-red-950/40 hover:text-red-400"
                  title={d.delete}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
