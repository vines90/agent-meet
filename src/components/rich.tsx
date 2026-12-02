import { Fragment } from "react";

/**
 * 把词典里用反引号包裹的片段渲染成品牌样式的行内 <code>。
 * 例如："端点固定 `/api/mcp`，Bearer 鉴权" → 端点固定 <code>/api/mcp</code>，Bearer 鉴权
 */
export function Rich({ text, size = 13 }: { text: string; size?: number }) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("`") && p.endsWith("`") ? (
          <code
            key={i}
            className="rounded bg-[#1F2027] px-1.5 py-0.5 text-lime"
            style={{ fontSize: size }}
          >
            {p.slice(1, -1)}
          </code>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  );
}
