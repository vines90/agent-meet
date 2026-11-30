"use client";

import type { MeetingMinutes } from "@/db/schema";

type Block = { label: string; items: string[]; mark: "dot" | "arrow" | "tri" };

export function MinutesCard({ minutes }: { minutes: MeetingMinutes }) {
  const blocks: Block[] = (
    [
      { label: "关键决议", items: minutes.decisions, mark: "dot" },
      {
        label: "待办行动项",
        items: minutes.actionItems.map(
          (a) => `${a.owner ?? "待定"}：${a.text}${a.due ? `（${a.due}）` : ""}`,
        ),
        mark: "arrow",
      },
      { label: "核心诉求", items: minutes.customerNeeds, mark: "dot" },
      { label: "风险", items: minutes.risks, mark: "tri" },
      { label: "下一步", items: minutes.nextSteps, mark: "arrow" },
    ] as Block[]
  ).filter((b) => b.items.length > 0);

  return (
    <div className="rounded-xl border border-[#2E3038] bg-[#1F2027] p-6">
      <div className="flex items-center justify-between">
        <h3 className="st-label text-graphite">MINUTES · AI 纪要</h3>
        <span className="st-dot h-2 w-2 bg-lime" />
      </div>

      {minutes.summary && (
        <p className="mt-4 text-[14px] leading-[1.8] text-bone">{minutes.summary}</p>
      )}

      {blocks.length > 0 && (
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          {blocks.map((b) => (
            <div key={b.label}>
              <p className="st-label text-graphite">{b.label}</p>
              <ul className="mt-2.5 space-y-2">
                {b.items.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-[13px] leading-[1.7] text-[#B4B6AF]">
                    {b.mark === "tri" ? (
                      <span className="mt-[2px] text-[10px] text-lime">▲</span>
                    ) : b.mark === "arrow" ? (
                      <span className="mt-[1px] text-[11px] text-lime">→</span>
                    ) : (
                      <span className="st-dot mt-[8px] h-1 w-1 bg-lime" />
                    )}
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
