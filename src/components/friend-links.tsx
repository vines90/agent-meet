/** 友情链接（站外，保留正常权重，仅加 noopener） */
export const FRIEND_LINKS = [{ name: "SohoBot", url: "https://sohobot.cc", host: "sohobot.cc" }] as const;

export function FriendLinks({ label, className = "" }: { label: string; className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-4 gap-y-2 ${className}`}>
      <span className="st-label text-graphite">{label}</span>
      {FRIEND_LINKS.map((l) => (
        <a
          key={l.url}
          href={l.url}
          target="_blank"
          rel="noopener"
          title={l.name}
          className="text-[12px] text-[#B4B6AF] transition-colors hover:text-lime"
          style={{ fontFamily: "var(--st-font-mono)" }}
        >
          {l.name} · {l.host}
        </a>
      ))}
    </div>
  );
}
