"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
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

function fmtDur(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(s / 60);
  return m > 0 ? `${m}分${s % 60}秒` : `${s}秒`;
}

export default function DashboardPage() {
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
        headers: { "Content-Type": "application/json" },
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
        window.open(`/live/${data.meeting.shareToken}`, "_blank", "noopener,noreferrer");
      }
    } finally {
      setCreating(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("确定删除这场会议记录？")) return;
    await fetch(`/api/meetings/${id}`, { method: "DELETE" });
    setMeetings((prev) => prev.filter((m) => m.id !== id));
  }

  return (
    <div className="space-y-9">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#2E3038] pb-7">
        <div>
          <h1 className="st-display text-[32px] leading-tight text-bone">会议</h1>
          <p className="mt-1.5 text-[12.5px] text-graphite">
            控制台、MCP 与 REST API 创建的会议统一沉淀在此
          </p>
        </div>

        <form onSubmit={createMeeting} className="flex items-center gap-2">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="会议标题（可选）"
            className="w-52 rounded-lg border border-[#3A3C44] bg-[#1F2027] px-3 py-2 text-[13px] text-bone outline-none transition-colors placeholder:text-graphite/60 focus:border-lime"
          />
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center gap-1.5 rounded-full bg-lime px-4 py-2 text-[13px] font-semibold text-void transition-opacity hover:opacity-88 disabled:opacity-45"
          >
            <Plus className="h-3.5 w-3.5" />
            {creating ? "创建中…" : "新建并录音"}
          </button>
        </form>
      </div>

      {loading ? (
        <div className="rounded-xl border border-[#2E3038] px-6 py-14 text-center text-[13px] text-graphite">
          加载中…
        </div>
      ) : meetings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#3A3C44] px-6 py-16 text-center">
          <p className="st-display text-[22px] text-bone">还没有会议</p>
          <p className="mx-auto mt-2 max-w-[26em] text-[12.5px] leading-[1.7] text-graphite">
            点击右上角新建，或在 Cursor / Claude 里配置 MCP 后直接让 Agent 发起会议。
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
                    href={`/meetings/${m.id}`}
                    className="truncate text-[14px] font-medium text-bone hover:text-lime"
                  >
                    {m.title}
                  </Link>
                  {Boolean(m.minutes) && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-lime px-2 py-0.5 text-[10px] font-semibold text-void">
                      <Sparkles className="h-2.5 w-2.5" />
                      已出纪要
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-[11.5px] text-graphite" style={{ fontFamily: "var(--st-font-mono)" }}>
                  {new Date(m.startedAt).toLocaleString("zh-CN")} · {m.segmentCount} 段 ·{" "}
                  {fmtDur(m.durationMs)}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={`/live/${m.shareToken}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-lime/40 bg-lime/10 px-3 py-1.5 text-[12px] font-medium text-lime transition-colors hover:bg-lime/18"
                >
                  <ExternalLink className="h-3 w-3" />
                  录音页
                </a>
                <Link
                  href={`/meetings/${m.id}`}
                  className="rounded-full border border-[#3A3C44] px-3 py-1.5 text-[12px] text-[#B4B6AF] transition-colors hover:border-graphite hover:text-bone"
                >
                  详情
                </Link>
                <button
                  type="button"
                  onClick={() => void remove(m.id)}
                  className="rounded-full p-2 text-graphite transition-colors hover:bg-red-950/40 hover:text-red-400"
                  title="删除会议"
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
