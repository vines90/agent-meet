"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n/client";
import { Plus, Trash2 } from "lucide-react";

type WebhookRow = {
  id: string;
  url: string;
  secret: string;
  events: string[];
  createdAt: string;
};

export default function WebhooksPage() {
  const { lang, t } = useI18n();
  const w18 = t.webhooks;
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
      headers: { "Content-Type": "application/json", "x-locale": lang },
      body: JSON.stringify({ url }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error ?? w18.createFailed);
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
    <div className="space-y-8">
      <div className="border-b border-[#2E3038] pb-7">
        <h1 className="st-display text-[32px] leading-tight text-bone">{w18.title}</h1>
        <p className="mt-1.5 text-[12.5px] text-graphite">
          {w18.sub}
        </p>
      </div>

      <form
        onSubmit={create}
        className="flex flex-wrap items-center gap-2 rounded-xl border border-[#2E3038] p-4"
      >
        <input
          type="url"
          required
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://your-server.com/webhooks/agent-meet"
          className="min-w-64 flex-1 rounded-lg border border-[#3A3C44] bg-[#1F2027] px-3.5 py-2.5 text-[13px] text-bone outline-none transition-colors placeholder:text-graphite/60 focus:border-lime"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-full bg-lime px-4 py-2.5 text-[13px] font-semibold text-void hover:opacity-88"
        >
          <Plus className="h-3.5 w-3.5" />
          {w18.add}
        </button>
        {error && <p className="w-full text-[12px] text-red-400">{error}</p>}
      </form>

      <div className="overflow-hidden rounded-xl border border-[#2E3038]">
        {list.length === 0 ? (
          <p className="px-5 py-12 text-center text-[12.5px] text-graphite">{w18.empty}</p>
        ) : (
          list.map((w) => (
            <div
              key={w.id}
              className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2E3038] px-5 py-4 last:border-b-0"
            >
              <div className="min-w-0">
                <p
                  className="truncate text-[13px] text-bone"
                  style={{ fontFamily: "var(--st-font-mono)" }}
                >
                  {w.url}
                </p>
                <p className="mt-1.5 text-[11px] text-graphite" style={{ fontFamily: "var(--st-font-mono)" }}>
                  SECRET {w.secret.slice(0, 14)}… · {w.events.join(" / ")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void remove(w.id)}
                className="rounded-full p-2 text-graphite transition-colors hover:bg-red-950/40 hover:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))
        )}
      </div>

      <div className="rounded-xl border border-[#2E3038] bg-[#0C0D10] px-5 py-4">
        <p className="st-label text-graphite">{w18.events}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {["segment.created", "meeting.ended", "minutes.ready"].map((e) => (
            <span
              key={e}
              className="rounded border border-[#3A3C44] px-2.5 py-1 text-[11.5px] text-[#B4B6AF]"
              style={{ fontFamily: "var(--st-font-mono)" }}
            >
              {e}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
