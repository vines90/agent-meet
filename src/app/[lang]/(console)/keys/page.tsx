"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n/client";
import { Check, Copy, KeyRound, Plus, Trash2 } from "lucide-react";

type ApiKeyRow = {
  id: string;
  name: string;
  keyPrefix: string;
  lastUsedAt: string | null;
  revokedAt: string | null;
  createdAt: string;
};

export default function KeysPage() {
  const { lang, t } = useI18n();
  const k18 = t.keys;
  const [keys, setKeys] = useState<ApiKeyRow[]>([]);
  const [name, setName] = useState("");
  const [freshKey, setFreshKey] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedMcp, setCopiedMcp] = useState(false);
  const [origin, setOrigin] = useState("http://localhost:3000");

  useEffect(() => {
    setOrigin(window.location.origin);
    const init = sessionStorage.getItem("agentmeet_initial_key");
    if (init) {
      setFreshKey(init);
      sessionStorage.removeItem("agentmeet_initial_key");
    }
    void load();
  }, []);

  async function load() {
    const res = await fetch("/api/keys");
    if (res.ok) {
      const data = (await res.json()) as { keys: ApiKeyRow[] };
      setKeys(data.keys);
    }
  }

  async function createKey(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/keys", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-locale": lang },
      body: JSON.stringify({ name: name.trim() || k18.defaultKeyName }),
    });
    if (res.ok) {
      const data = (await res.json()) as { rawKey: string };
      setFreshKey(data.rawKey);
      setName("");
      await load();
    }
  }

  async function revoke(id: string) {
    if (!confirm(k18.confirmRevoke)) return;
    await fetch(`/api/keys/${id}`, { method: "DELETE" });
    await load();
  }

  const displayKey = freshKey ?? "am_live_your_api_key";
  const mcpJson = JSON.stringify(
    {
      mcpServers: {
        "agent-meeting": {
          url: `${origin}/api/mcp${lang === "en" ? "?lang=en" : ""}`,
          headers: { Authorization: `Bearer ${displayKey}` },
        },
      },
    },
    null,
    2,
  );

  return (
    <div className="space-y-8">
      <div className="border-b border-[#2E3038] pb-7">
        <h1 className="st-display text-[32px] leading-tight text-bone">{k18.title}</h1>
        <p className="mt-1.5 text-[12.5px] text-graphite">
          {k18.sub}
        </p>
      </div>

      {freshKey && (
        <div className="rounded-xl border border-lime/40 bg-lime/8 p-5">
          <p className="st-label text-lime">{k18.newKeyLabel}</p>
          <div className="mt-3 flex items-center gap-2">
            <code
              className="flex-1 overflow-x-auto rounded-lg bg-[#0C0D10] px-3.5 py-2.5 text-[12.5px] text-lime"
              style={{ fontFamily: "var(--st-font-mono)" }}
            >
              {freshKey}
            </code>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard.writeText(freshKey);
                setCopiedKey(true);
                setTimeout(() => setCopiedKey(false), 1800);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-lime px-3 py-2.5 text-[12px] font-semibold text-void hover:opacity-88"
            >
              {copiedKey ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedKey ? k18.copied : k18.copy}
            </button>
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-[#2E3038] bg-[#0C0D10]">
        <div className="flex items-center justify-between border-b border-[#2E3038] px-5 py-3">
          <span className="st-label text-graphite">MCP.JSON</span>
          <button
            type="button"
            onClick={() => {
              void navigator.clipboard.writeText(mcpJson);
              setCopiedMcp(true);
              setTimeout(() => setCopiedMcp(false), 1800);
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1F2027] px-3 py-1.5 text-[11.5px] text-lime transition-colors hover:bg-[#2A2C33]"
          >
            {copiedMcp ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
            {copiedMcp ? k18.copied : k18.copyAll}
          </button>
        </div>
        <pre
          className="overflow-x-auto px-5 py-5 text-[12.5px] leading-[1.9] text-[#B4B6AF]"
          style={{ fontFamily: "var(--st-font-mono)" }}
        >
          {mcpJson}
        </pre>
      </div>

      <div className="rounded-xl border border-[#2E3038]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2E3038] px-5 py-4">
          <h2 className="text-[13.5px] font-semibold text-bone">{k18.workspaceKeys}</h2>
          <form onSubmit={createKey} className="flex items-center gap-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={k18.notePlaceholder}
              className="w-48 rounded-lg border border-[#3A3C44] bg-[#1F2027] px-3 py-1.5 text-[12px] text-bone outline-none transition-colors placeholder:text-graphite/60 focus:border-lime"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-full bg-lime px-3 py-1.5 text-[12px] font-semibold text-void hover:opacity-88"
            >
              <Plus className="h-3 w-3" />
              {k18.create}
            </button>
          </form>
        </div>

        <div>
          {keys.length === 0 && (
            <p className="px-5 py-10 text-center text-[12.5px] text-graphite">{k18.empty}</p>
          )}
          {keys.map((k) => (
            <div
              key={k.id}
              className="flex items-center justify-between border-b border-[#2E3038] px-5 py-3.5 last:border-b-0"
            >
              <div className="flex items-center gap-3">
                <KeyRound className="h-3.5 w-3.5 text-graphite" strokeWidth={1.7} />
                <div>
                  <p className="text-[13px] text-bone">
                    {k.name}
                    {k.revokedAt && (
                      <span className="ml-2 rounded-full bg-red-950/60 px-2 py-0.5 text-[10px] text-red-400">
                        {k18.revoked}
                      </span>
                    )}
                  </p>
                  <p
                    className="mt-0.5 text-[11px] text-graphite"
                    style={{ fontFamily: "var(--st-font-mono)" }}
                  >
                    {k.keyPrefix}•••• ·{" "}
                    {k.lastUsedAt ? new Date(k.lastUsedAt).toLocaleString(lang === "zh" ? "zh-CN" : "en-US") : k18.neverUsed}
                  </p>
                </div>
              </div>
              {!k.revokedAt && (
                <button
                  type="button"
                  onClick={() => void revoke(k.id)}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11.5px] text-graphite transition-colors hover:bg-red-950/40 hover:text-red-400"
                >
                  <Trash2 className="h-3 w-3" />
                  {k18.revoke}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
