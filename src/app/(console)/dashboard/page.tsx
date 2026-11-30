"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ExternalLink, Mic, Plus, Sparkles, Trash2 } from "lucide-react";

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
        body: JSON.stringify({ title: title.trim() || undefined, translateEnabled: true, targetLang: "auto" }),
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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">会议记录</h1>
          <p className="mt-0.5 text-xs text-slate-500">
            所有通过控制台、MCP 或 REST API 创建的会议均在此统一沉淀
          </p>
        </div>

        <form onSubmit={createMeeting} className="flex items-center gap-2">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="输入会议标题（可选）"
            className="w-56 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600"
          />
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            {creating ? "创建中…" : "新建并录音"}
          </button>
        </form>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-400">
          加载中…
        </div>
      ) : meetings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Mic className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-3 text-sm font-medium text-slate-700">还没有会议记录</p>
          <p className="mt-1 text-xs text-slate-500">
            点击右上角「新建并录音」，或者在 Cursor / Claude 中配置 MCP 后直接让 Agent 发起会议
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-xs">
          {meetings.map((m) => (
            <div key={m.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-block h-2 w-2 rounded-full ${
                      m.status === "recording" ? "animate-pulse bg-red-500" : "bg-slate-300"
                    }`}
                  />
                  <Link
                    href={`/meetings/${m.id}`}
                    className="truncate text-sm font-semibold text-slate-900 hover:text-teal-700"
                  >
                    {m.title}
                  </Link>
                  {Boolean(m.minutes) && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-800">
                      <Sparkles className="h-3 w-3" />
                      已出纪要
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {new Date(m.startedAt).toLocaleString("zh-CN")} · {m.segmentCount} 段 ·{" "}
                  {fmtDur(m.durationMs)}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={`/live/${m.shareToken}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1.5 text-xs font-medium text-teal-800 hover:bg-teal-100"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  打开录音页
                </a>
                <Link
                  href={`/meetings/${m.id}`}
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  详情
                </Link>
                <button
                  type="button"
                  onClick={() => void remove(m.id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  title="删除会议"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
