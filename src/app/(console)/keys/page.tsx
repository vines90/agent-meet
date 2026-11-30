"use client";

import { useEffect, useState } from "react";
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
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim() || "Agent Key" }),
    });
    if (res.ok) {
      const data = (await res.json()) as { rawKey: string };
      setFreshKey(data.rawKey);
      setName("");
      await load();
    }
  }

  async function revoke(id: string) {
    if (!confirm("吊销后使用该 Key 的 Agent 将无法调用，确认吊销？")) return;
    await fetch(`/api/keys/${id}`, { method: "DELETE" });
    await load();
  }

  const displayKey = freshKey ?? "am_live_your_api_key";
  const mcpJson = JSON.stringify(
    {
      mcpServers: {
        "agent-meet": {
          url: `${origin}/api/mcp`,
          headers: {
            Authorization: `Bearer ${displayKey}`,
          },
        },
      },
    },
    null,
    2,
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">API Key & MCP 一键接入</h1>
        <p className="mt-0.5 text-xs text-slate-500">
          将下方 MCP 配置粘贴到 Cursor、Claude Desktop、Dify 或任意支持 Streamable HTTP MCP 的 Agent
        </p>
      </div>

      {freshKey && (
        <div className="rounded-xl border border-teal-300 bg-teal-50 p-4">
          <p className="text-xs font-semibold text-teal-900">
            新生成的 API Key（仅展示这一次，请立即复制保存）：
          </p>
          <div className="mt-2 flex items-center gap-2">
            <code className="flex-1 overflow-x-auto rounded-lg bg-white px-3 py-2 font-mono text-xs text-slate-900">
              {freshKey}
            </code>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard.writeText(freshKey);
                setCopiedKey(true);
                setTimeout(() => setCopiedKey(false), 1800);
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-2 text-xs font-medium text-white hover:bg-teal-800"
            >
              {copiedKey ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedKey ? "已复制" : "复制 Key"}
            </button>
          </div>
        </div>
      )}

      {/* MCP JSON 面板 */}
      <div className="rounded-xl border border-slate-800 bg-slate-950 p-5 text-slate-100">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-medium text-slate-300">Cursor / Claude / Dify MCP 配置</span>
          <button
            type="button"
            onClick={() => {
              void navigator.clipboard.writeText(mcpJson);
              setCopiedMcp(true);
              setTimeout(() => setCopiedMcp(false), 1800);
            }}
            className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2.5 py-1 text-xs text-teal-300 hover:bg-slate-700"
          >
            {copiedMcp ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedMcp ? "已复制 JSON" : "一键复制配置"}
          </button>
        </div>
        <pre className="overflow-x-auto font-mono text-xs leading-6 text-teal-200">{mcpJson}</pre>
      </div>

      {/* API Keys 管理 */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
          <h2 className="text-sm font-semibold text-slate-900">工作区 API Keys</h2>
          <form onSubmit={createKey} className="flex items-center gap-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Key 备注，如 Cursor / Dify"
              className="w-52 rounded-lg border border-slate-300 px-3 py-1.5 text-xs outline-none focus:border-teal-600"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-800"
            >
              <Plus className="h-3.5 w-3.5" />
              创建 Key
            </button>
          </form>
        </div>

        <div className="divide-y divide-slate-100">
          {keys.map((k) => (
            <div key={k.id} className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <KeyRound className="h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    {k.name}
                    {k.revokedAt && (
                      <span className="ml-2 rounded bg-red-50 px-1.5 py-0.5 text-[10px] text-red-600">
                        已吊销
                      </span>
                    )}
                  </p>
                  <p className="font-mono text-xs text-slate-500">
                    {k.keyPrefix}•••••••• · 最近使用：
                    {k.lastUsedAt ? new Date(k.lastUsedAt).toLocaleString("zh-CN") : "从未"}
                  </p>
                </div>
              </div>
              {!k.revokedAt && (
                <button
                  type="button"
                  onClick={() => void revoke(k.id)}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-slate-500 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  吊销
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
