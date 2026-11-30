export default function DocsPage() {
  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-xl font-bold text-slate-900">开发者接入文档</h1>
        <p className="mt-1 text-sm text-slate-600">
          支持两种接入方式：标准 Streamable HTTP MCP 协议（推荐用于 AI Agent）与 REST API + Webhook。
        </p>
      </div>

      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-base font-semibold text-slate-900">1. MCP 协议工具清单（POST /api/mcp）</h2>
        <p className="text-xs text-slate-500">
          认证方式：HTTP Header 传入 <code>Authorization: Bearer am_live_...</code>
        </p>
        <ul className="space-y-2 text-sm text-slate-700">
          <li>
            <code className="font-semibold text-teal-800">meeting_start</code> — 创建会议并返回免登录录音链接{" "}
            <code>liveUrl</code>。
          </li>
          <li>
            <code className="font-semibold text-teal-800">meeting_get_transcript</code> —
            读取会议实时逐字稿与双语翻译（支持 <code>sinceSeq</code> 增量拉取）。
          </li>
          <li>
            <code className="font-semibold text-teal-800">meeting_list</code> — 列出工作区最近的会议列表。
          </li>
          <li>
            <code className="font-semibold text-teal-800">meeting_rename_speaker</code> —
            将说话人改名或合并到已有说话人（同步声纹质心）。
          </li>
          <li>
            <code className="font-semibold text-teal-800">meeting_generate_minutes</code> —
            生成结构化会议纪要（摘要、决议、待办、客户诉求、风险与下一步）。
          </li>
          <li>
            <code className="font-semibold text-teal-800">meeting_stop</code> — 结束会议并触发{" "}
            <code>meeting.ended</code> Webhook。
          </li>
        </ul>
      </section>

      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-base font-semibold text-slate-900">2. REST API v1</h2>
        <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 font-mono text-xs leading-6 text-teal-200">
{`# 创建会议并获取免登录录音链接
curl -X POST https://your-domain/api/v1/meetings \\
  -H "Authorization: Bearer am_live_..." \\
  -H "Content-Type: application/json" \\
  -d '{"title": "客户需求访谈", "translateEnabled": true, "targetLang": "auto"}'

# 增量拉取实时逐字稿
curl "https://your-domain/api/v1/meetings/<id>/transcript?sinceSeq=0" \\
  -H "Authorization: Bearer am_live_..."

# 一键生成结构化纪要
curl -X POST https://your-domain/api/v1/meetings/<id>/minutes \\
  -H "Authorization: Bearer am_live_..."`}
        </pre>
      </section>

      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-base font-semibold text-slate-900">3. Webhook 验签</h2>
        <p className="text-sm text-slate-600">
          每次推送均携带 Header <code>X-AgentMeet-Event</code> 与 <code>X-AgentMeet-Signature</code>（值为{" "}
          <code>sha256=&lt;HMAC-SHA256(secret, rawBody)&gt;</code>），使用你的 Signing Secret 校验即可。
        </p>
      </section>
    </div>
  );
}
