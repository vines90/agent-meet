"use client";

import type { MeetingMinutes } from "@/db/schema";

export function MinutesCard({ minutes }: { minutes: MeetingMinutes }) {
  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900">AI 结构化会议纪要</h3>
      </div>

      {minutes.summary && (
        <div className="rounded-lg bg-teal-50/70 p-3.5 text-sm leading-relaxed text-slate-800">
          {minutes.summary}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {minutes.decisions.length > 0 && (
          <div>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">关键决议</h4>
            <ul className="space-y-1.5 text-sm text-slate-700">
              {minutes.decisions.map((d, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-teal-600">•</span>
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {minutes.actionItems.length > 0 && (
          <div>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">待办行动项</h4>
            <ul className="space-y-1.5 text-sm text-slate-700">
              {minutes.actionItems.map((a, i) => (
                <li key={i} className="rounded-md bg-slate-50 px-2.5 py-1.5">
                  <span className="font-medium text-slate-900">{a.owner ?? "待定"}</span>：{a.text}
                  {a.due && <span className="ml-1.5 text-xs text-slate-400">({a.due})</span>}
                </li>
              ))}
            </ul>
          </div>
        )}

        {minutes.customerNeeds.length > 0 && (
          <div>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">核心诉求与关注点</h4>
            <ul className="space-y-1.5 text-sm text-slate-700">
              {minutes.customerNeeds.map((c, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-indigo-600">•</span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {(minutes.risks.length > 0 || minutes.nextSteps.length > 0) && (
          <div>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">风险与下一步</h4>
            <ul className="space-y-1.5 text-sm text-slate-700">
              {minutes.risks.map((r, i) => (
                <li key={`r-${i}`} className="flex gap-2">
                  <span className="text-amber-600">▲</span>
                  <span>{r}</span>
                </li>
              ))}
              {minutes.nextSteps.map((n, i) => (
                <li key={`n-${i}`} className="flex gap-2">
                  <span className="text-emerald-600">→</span>
                  <span>{n}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
