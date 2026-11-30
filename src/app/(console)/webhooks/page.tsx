"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Webhook } from "lucide-react";

type WebhookRow = {
  id: string;
  url: string;
  secret: string;
  events: string[];
  enabled: boolean;
  createdAt: string;
};

export default function WebhooksPage() {
  const [list, setList] = useState<WebhookRow[]>([]);
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/webhooks");
    if (res.ok) {
      const data = (await res.json()) as { webhooks: WebhookRow[] };
      setList(data.webhooks);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/webhooks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error ?? "创建失败");
      return;
    }
    setUrl("");
    await load();
  }

  async function remove(id: string) {
    await fetch(`/api/webhooks/${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Webhooks 实时推送</h1>
        <p className="mt-0.5 text-xs text-slate-500">
          会议每产出一条逐字稿（segment.created）、结束（meeting.ended）或纪要生成（minutes.ready）时，
          通过 HMAC-SHA256 签名实时推送到你的服务
        </p>
      </div>

      <form onSubmit={create} className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-4">
        <input
          type="url"
          required
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://your-server.com/webhooks/agent-meet"
          className="min-w-64 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
        >
          <Plus className="h-4 w-4" />
          添加 Webhook
        </button>
        {error && <p className="w-full text-xs text-red-600">{error}</p>}
      </form>

      <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
        {list.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">暂未配置 Webhook</div>
        ) : (
          list.map((w) => (
            <div key={w.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Webhook className="h-4 w-4 text-teal-600" />
                  <span className="truncate font-mono text-sm text-slate-900">{w.url}</span>
                </div>
                <p className="mt-1 font-mono text-xs text-slate-500">
                  Signing Secret: {w.secret} · 事件: {w.events.join(", ")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void remove(w.id)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
