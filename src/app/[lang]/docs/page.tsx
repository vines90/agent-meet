import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { getI18n } from "@/lib/i18n/server";
import { LangSwitch } from "@/components/lang-switch";
import { Rich } from "@/components/rich";
import { FriendLinks } from "@/components/friend-links";
import type { Messages } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.meta.docsTitle, description: t.meta.docsDescription };
}

function Mark({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} aria-hidden>
      <path
        fill="#FFFFFF"
        d="M37.95 143.86 Q34.95 143.86 36.7 141.42 L89.19 68.29 Q90.94 65.86 93.94 65.86 L115.65 65.86 Q118.65 65.86 119.86 68.61 L128.81 89.11 Q130.01 91.86 127.01 91.86 L105.3 91.86 Q102.3 91.86 101.9 90.95 L101.82 90.77 Q101.43 89.86 99.68 92.29 L77.33 123.42 Q75.58 125.86 78.58 125.86 L141.86 125.86 Q144.86 125.86 146.06 128.61 L162.88 167.11 Q164.08 169.86 161.08 169.86 L139.37 169.86 Q136.37 169.86 135.17 167.11 L126.21 146.61 Q125.01 143.86 122.01 143.86 Z M103.47 102.29 Q105.22 99.86 108.22 99.86 L130.51 99.86 Q133.51 99.86 134.71 102.61 L140.17 115.11 Q141.37 117.86 138.37 117.86 L95.29 117.86 Q92.29 117.86 94.04 115.42 Z M27.45 154.29 Q29.2 151.86 32.2 151.86 L94.91 151.86 Q97.91 151.86 96.16 154.29 L86.74 167.42 Q84.99 169.86 81.99 169.86 L19.28 169.86 Q16.28 169.86 18.03 167.42 Z"
      />
      <path fill="#C8FF2E" d="M94.01 44 A13.86 13.86 0 1 0 121.73 44 A13.86 13.86 0 1 0 94.01 44 Z" />
    </svg>
  );
}

const MCP_JSON = `{
  "mcpServers": {
    "agent-meeting": {
      "url": "https://agent-meeting.steplan.ai/api/mcp",
      "headers": { "Authorization": "Bearer am_live_xxx" }
    }
  }
}`;

function restSample(d: Messages["docs"]) {
  return `# ${d.restCreate}
curl -X POST https://agent-meeting.steplan.ai/api/v1/meetings \\
  -H "Authorization: Bearer am_live_..." \\
  -H "Content-Type: application/json" \\
  -d '{"title":"${d.restTitle}","translateEnabled":true,"targetLang":"auto"}'

# ${d.restTranscript}
curl ".../api/v1/meetings/<id>/transcript?sinceSeq=0" \\
  -H "Authorization: Bearer am_live_..."

# ${d.restMinutes}
curl -X POST ".../api/v1/meetings/<id>/minutes" \\
  -H "Authorization: Bearer am_live_..."`;
}

function verifySample(d: Messages["docs"]) {
  return `// ${d.verifyComment}
import crypto from "node:crypto";

const expected = "sha256=" + crypto
  .createHmac("sha256", process.env.AGENTMEET_WEBHOOK_SECRET)
  .update(rawBody)
  .digest("hex");

crypto.timingSafeEqual(
  Buffer.from(expected),
  Buffer.from(req.headers["x-agentmeet-signature"]),
);`;
}

function Section({
  no,
  title,
  children,
}: {
  no: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-[#2E3038] pt-9">
      <div className="flex items-baseline gap-4">
        <span className="st-label text-graphite">{no}</span>
        <h2 className="st-display text-[24px] leading-tight text-bone">{title}</h2>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Code({ children }: { children: string }) {
  return (
    <pre
      className="mt-4 overflow-x-auto rounded-xl border border-[#2E3038] bg-[#0C0D10] px-5 py-4 text-[12.5px] leading-[1.9] text-[#B4B6AF]"
      style={{ fontFamily: "var(--st-font-mono)" }}
    >
      {children}
    </pre>
  );
}

export default async function DocsPage() {
  const { t, href } = await getI18n();
  const d = t.docs;
  return (
    <div className="min-h-screen bg-void text-bone">
      <header className="sticky top-0 z-40 border-b border-[#2E3038] bg-void/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[900px] items-center justify-between px-6">
          <Link href={href("/")} className="flex items-center gap-2.5">
            <Mark />
            <span className="st-latin text-[14px] text-bone">agentmeet</span>
          </Link>
          <div className="flex items-center gap-5">
            <LangSwitch />
            <Link
              href={href("/")}
              className="inline-flex items-center gap-1.5 text-[12.5px] text-graphite transition-colors hover:text-bone"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t.common.back}
            </Link>
            <Link
              href={href("/register")}
              className="rounded-full bg-lime px-4 py-1.5 text-[12.5px] font-semibold text-void hover:opacity-88"
            >
              {t.common.getStarted}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[900px] px-6 py-14">
        <h1 className="st-display text-[42px] leading-[1.1] text-bone">{d.h1}</h1>
        <p className="mt-5 max-w-[36em] text-[15px] leading-[1.8] text-[#B4B6AF]">
          <Rich text={d.intro} />
        </p>

        <div className="mt-14 space-y-9">
          <Section no="01" title={d.s1Title}>
            <p className="text-[13.5px] leading-[1.8] text-[#B4B6AF]">
              <Rich text={d.s1Body} size={12.5} />
            </p>
            <p className="mt-3 text-[13.5px] leading-[1.8] text-[#B4B6AF]">
              <Rich text={d.s1Lang} size={12.5} />
            </p>
            <Code>{MCP_JSON}</Code>
          </Section>

          <Section no="02" title={d.s2Title}>
            <div className="overflow-hidden rounded-xl border border-[#2E3038]">
              {d.tools.map(({ name, args, desc }) => (
                <div key={name} className="border-b border-[#2E3038] px-5 py-4 last:border-b-0">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <code className="text-[12.5px] text-lime" style={{ fontFamily: "var(--st-font-mono)" }}>
                      {name}
                    </code>
                    <code className="text-[11px] text-graphite" style={{ fontFamily: "var(--st-font-mono)" }}>
                      ({args})
                    </code>
                  </div>
                  <p className="mt-1.5 text-[13px] leading-[1.7] text-[#B4B6AF]">{desc}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section no="03" title={d.s3Title}>
            <p className="text-[13.5px] leading-[1.8] text-[#B4B6AF]">
              <Rich text={d.s3Body} size={12.5} />
            </p>
            <ul className="mt-4 space-y-2 text-[13px] leading-[1.7] text-[#B4B6AF]">
              {d.s3Bullets.map((b) => (
                <li key={b} className="flex items-start gap-2.5">
                  <span className="st-dot mt-[8px] h-1 w-1 bg-lime" />
                  {b}
                </li>
              ))}
            </ul>
          </Section>

          <Section no="04" title={d.s4Title}>
            <p className="text-[13.5px] leading-[1.8] text-[#B4B6AF]">
              <Rich text={d.s4Body} size={12.5} />
            </p>
            <Code>{restSample(d)}</Code>
          </Section>

          <Section no="05" title={d.s5Title}>
            <p className="text-[13.5px] leading-[1.8] text-[#B4B6AF]">
              <Rich text={d.s5Body} size={12} />
            </p>
            <Code>{verifySample(d)}</Code>
          </Section>

          <Section no="06" title={d.s6Title}>
            <p className="text-[13.5px] leading-[1.8] text-[#B4B6AF]">
              <Rich text={d.s6Body} size={12.5} />
            </p>
          </Section>
        </div>

        <footer className="mt-16 border-t border-[#2E3038] pt-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="st-label text-graphite">{t.common.steplan}</span>
            <a
              href="https://steplan.ai"
              className="text-[11px] text-graphite transition-colors hover:text-lime"
              style={{ fontFamily: "var(--st-font-mono)" }}
            >
              steplan.ai
            </a>
          </div>
          <FriendLinks label={t.common.friendLinks} className="mt-4" />
        </footer>
      </main>
    </div>
  );
}
