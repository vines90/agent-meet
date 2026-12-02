import { and, asc, desc, eq, gt, inArray, sql } from "drizzle-orm";
import {
  getDb,
  MEETING_TARGET_LANGS,
  meetings,
  meetingSegments,
  type MeetingMinutes,
  type MeetingTargetLang,
} from "@/db";
import { detectSourceLang, generateMinutesFromTranscript, transcribeWithDeepSeek, translateLines } from "./asr";
import { generateShareToken } from "./auth";
import { AppError } from "./i18n/errors";
import { getMessages, type Locale } from "./i18n";
import { assignSpeakerByVoiceprint, extractVoiceprintFromWav, renameVoiceprintCentroids } from "./voiceprint";
import { dispatchWebhook } from "./webhooks";

export type MeetingRow = typeof meetings.$inferSelect;
export type MeetingSegmentRow = typeof meetingSegments.$inferSelect;

export type MeetingSummary = MeetingRow & { segmentCount: number };

function normalizeLang(raw?: string | null): MeetingTargetLang {
  if (raw && (MEETING_TARGET_LANGS as readonly string[]).includes(raw)) {
    return raw as MeetingTargetLang;
  }
  return "auto";
}

function defaultTitle(lang: Locale = "zh"): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  return `${getMessages(lang).meetingDefaults.title} ${mm}/${dd} ${hh}:${mi}`;
}

export async function createMeeting(
  workspaceId: string,
  input: {
    title?: string;
    translateEnabled?: boolean;
    targetLang?: string;
    metadata?: Record<string, unknown>;
    /** 界面/调用方语言，仅用于生成默认标题 */
    lang?: Locale;
  } = {},
): Promise<MeetingSummary> {
  const db = getDb();
  const [row] = await db
    .insert(meetings)
    .values({
      workspaceId,
      title: input.title?.trim().slice(0, 120) || defaultTitle(input.lang),
      shareToken: generateShareToken(),
      status: "recording",
      translateEnabled: input.translateEnabled ?? true,
      targetLang: normalizeLang(input.targetLang),
      metadata: input.metadata ?? {},
    })
    .returning();
  return { ...row!, segmentCount: 0 };
}

export async function listMeetings(workspaceId: string, limit = 40): Promise<MeetingSummary[]> {
  const db = getDb();
  const rows = await db
    .select()
    .from(meetings)
    .where(eq(meetings.workspaceId, workspaceId))
    .orderBy(desc(meetings.startedAt))
    .limit(limit);

  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);
  const counts = await db
    .select({ meetingId: meetingSegments.meetingId, n: sql<number>`count(*)::int` })
    .from(meetingSegments)
    .where(inArray(meetingSegments.meetingId, ids))
    .groupBy(meetingSegments.meetingId);
  const countMap = new Map(counts.map((c) => [c.meetingId, c.n]));

  return rows.map((r) => ({ ...r, segmentCount: countMap.get(r.id) ?? 0 }));
}

export async function getMeetingById(workspaceId: string, meetingId: string): Promise<MeetingSummary | null> {
  const db = getDb();
  const [row] = await db
    .select()
    .from(meetings)
    .where(and(eq(meetings.id, meetingId), eq(meetings.workspaceId, workspaceId)))
    .limit(1);
  if (!row) return null;
  const [cnt] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(meetingSegments)
    .where(eq(meetingSegments.meetingId, row.id));
  return { ...row, segmentCount: cnt?.n ?? 0 };
}

export async function getMeetingByToken(shareToken: string): Promise<MeetingSummary | null> {
  const db = getDb();
  const [row] = await db.select().from(meetings).where(eq(meetings.shareToken, shareToken)).limit(1);
  if (!row) return null;
  const [cnt] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(meetingSegments)
    .where(eq(meetingSegments.meetingId, row.id));
  return { ...row, segmentCount: cnt?.n ?? 0 };
}

export async function updateMeeting(
  workspaceId: string,
  meetingId: string,
  patch: {
    title?: string;
    translateEnabled?: boolean;
    targetLang?: string;
    consentConfirmed?: boolean;
    lang?: Locale;
  },
): Promise<MeetingSummary | null> {
  const db = getDb();
  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (patch.title !== undefined) updates.title = patch.title.trim().slice(0, 120) || getMessages(patch.lang ?? "zh").meetingDefaults.title;
  if (patch.translateEnabled !== undefined) updates.translateEnabled = patch.translateEnabled;
  if (patch.targetLang !== undefined) updates.targetLang = normalizeLang(patch.targetLang);
  if (patch.consentConfirmed !== undefined) updates.consentConfirmed = patch.consentConfirmed;

  await db
    .update(meetings)
    .set(updates)
    .where(and(eq(meetings.id, meetingId), eq(meetings.workspaceId, workspaceId)));
  return getMeetingById(workspaceId, meetingId);
}

export async function deleteMeeting(workspaceId: string, meetingId: string): Promise<void> {
  const db = getDb();
  await db.delete(meetings).where(and(eq(meetings.id, meetingId), eq(meetings.workspaceId, workspaceId)));
}

export async function listSegments(
  workspaceId: string,
  meetingId: string,
  sinceSeq?: number,
): Promise<MeetingSegmentRow[]> {
  const db = getDb();
  const conds = [eq(meetingSegments.meetingId, meetingId), eq(meetingSegments.workspaceId, workspaceId)];
  if (sinceSeq !== undefined && Number.isFinite(sinceSeq)) {
    conds.push(gt(meetingSegments.seq, sinceSeq));
  }
  return db
    .select()
    .from(meetingSegments)
    .where(and(...conds))
    .orderBy(asc(meetingSegments.startMs), asc(meetingSegments.seq));
}

export async function processAudioSegment(
  workspaceId: string,
  meetingId: string,
  input: {
    bytes: Uint8Array;
    contentType: string;
    seq: number;
    startMs: number;
    translateEnabled?: boolean;
    targetLang?: string;
    asyncTranslate?: boolean;
    lang?: Locale;
  },
): Promise<{ segments: MeetingSegmentRow[]; durationMs: number }> {
  const meeting = await getMeetingById(workspaceId, meetingId);
  if (!meeting) throw new AppError("meeting_not_found");
  if (meeting.status === "ended") throw new AppError("meeting_ended_recording");

  const asr = await transcribeWithDeepSeek(input.bytes, {
    filename: `seg-${input.seq}.wav`,
    contentType: input.contentType || "audio/wav",
  });
  const text = asr.text.trim();
  if (!text) return { segments: [], durationMs: asr.durationMs };

  const doTranslate = (input.translateEnabled ?? meeting.translateEnabled) && !input.asyncTranslate;
  const lang = normalizeLang(input.targetLang ?? meeting.targetLang);
  const translations = doTranslate ? await translateLines([text], lang, input.lang) : [null];

  const db = getDb();
  const aliases = meeting.speakerAliases ?? {};
  const segSeq = input.seq * 100;
  const startMs = Math.max(0, input.startMs);
  const endMs = Math.max(startMs, input.startMs + asr.durationMs);
  const maxEnd = Math.max(meeting.durationMs, endMs);

  const vp = extractVoiceprintFromWav(input.bytes);
  const [lastSeg] = await db
    .select({ speaker: meetingSegments.speaker })
    .from(meetingSegments)
    .where(and(eq(meetingSegments.meetingId, meeting.id), eq(meetingSegments.workspaceId, workspaceId)))
    .orderBy(desc(meetingSegments.seq))
    .limit(1);

  let speaker: string;
  let nextCentroids = meeting.speakerCentroids ?? [];
  if (vp) {
    const assigned = assignSpeakerByVoiceprint(
      nextCentroids,
      vp.vector,
      vp.speechSec,
      aliases,
      lastSeg?.speaker ?? null,
    );
    speaker = assigned.speaker;
    nextCentroids = assigned.centroids;
  } else {
    speaker = lastSeg?.speaker ?? aliases["说话人1"] ?? "说话人1";
  }

  const sourceLang = detectSourceLang(text);
  const [row] = await db
    .insert(meetingSegments)
    .values({
      meetingId: meeting.id,
      workspaceId,
      seq: segSeq,
      startMs,
      endMs,
      speaker,
      text,
      translation: translations[0] ?? null,
      sourceLang,
    })
    .onConflictDoUpdate({
      target: [meetingSegments.meetingId, meetingSegments.seq],
      set: {
        startMs,
        endMs,
        speaker,
        text,
        translation: translations[0] ?? null,
        sourceLang,
      },
    })
    .returning();

  await db
    .update(meetings)
    .set({ durationMs: maxEnd, speakerCentroids: nextCentroids, updatedAt: new Date() })
    .where(and(eq(meetings.id, meeting.id), eq(meetings.workspaceId, workspaceId)));

  if (row) {
    void dispatchWebhook(workspaceId, "segment.created", {
      meetingId: meeting.id,
      title: meeting.title,
      segment: {
        seq: row.seq,
        startMs: row.startMs,
        endMs: row.endMs,
        speaker: row.speaker,
        text: row.text,
        translation: row.translation,
      },
    });
  }

  return { segments: row ? [row] : [], durationMs: asr.durationMs };
}

export async function translateSegmentsBySeq(
  workspaceId: string,
  meetingId: string,
  seqs: number[],
  targetLang: string,
  uiLang: Locale = "zh",
): Promise<{ segments: MeetingSegmentRow[] }> {
  if (seqs.length === 0) return { segments: [] };
  const lang = normalizeLang(targetLang);
  const db = getDb();
  const rows = await db
    .select()
    .from(meetingSegments)
    .where(
      and(
        eq(meetingSegments.meetingId, meetingId),
        eq(meetingSegments.workspaceId, workspaceId),
        inArray(meetingSegments.seq, seqs),
      ),
    )
    .orderBy(asc(meetingSegments.startMs), asc(meetingSegments.seq));

  if (rows.length === 0) return { segments: [] };
  const translations = await translateLines(rows.map((r) => r.text), lang, uiLang);
  const updated: MeetingSegmentRow[] = [];

  for (let i = 0; i < rows.length; i += 1) {
    const seg = rows[i]!;
    const tr = translations[i] ?? seg.translation;
    const [row] = await db
      .update(meetingSegments)
      .set({ translation: tr })
      .where(and(eq(meetingSegments.id, seg.id), eq(meetingSegments.workspaceId, workspaceId)))
      .returning();
    if (row) updated.push(row);
  }
  return { segments: updated };
}

export async function retranslateMeeting(
  workspaceId: string,
  meetingId: string,
  targetLang: string,
  uiLang: Locale = "zh",
): Promise<{ meeting: MeetingSummary | null; segments: MeetingSegmentRow[] }> {
  const lang = normalizeLang(targetLang);
  await updateMeeting(workspaceId, meetingId, { translateEnabled: true, targetLang: lang });
  const segs = await listSegments(workspaceId, meetingId);
  if (segs.length === 0) {
    return { meeting: await getMeetingById(workspaceId, meetingId), segments: [] };
  }

  const translations = await translateLines(segs.map((s) => s.text), lang, uiLang);
  const db = getDb();
  const updated: MeetingSegmentRow[] = [];
  for (let i = 0; i < segs.length; i += 1) {
    const seg = segs[i]!;
    const tr = translations[i] ?? seg.translation;
    const [row] = await db
      .update(meetingSegments)
      .set({ translation: tr })
      .where(and(eq(meetingSegments.id, seg.id), eq(meetingSegments.workspaceId, workspaceId)))
      .returning();
    if (row) updated.push(row);
  }
  return { meeting: await getMeetingById(workspaceId, meetingId), segments: updated };
}

export async function renameSpeaker(
  workspaceId: string,
  meetingId: string,
  from: string,
  to: string,
): Promise<{ updated: number; aliases: Record<string, string> }> {
  const cleanFrom = from.trim();
  const cleanTo = to.trim().slice(0, 40);
  if (!cleanFrom || !cleanTo || cleanFrom === cleanTo) throw new AppError("speaker_name_required");

  const meeting = await getMeetingById(workspaceId, meetingId);
  if (!meeting) throw new AppError("meeting_not_found");

  const aliases: Record<string, string> = { ...(meeting.speakerAliases ?? {}) };
  for (const [k, v] of Object.entries(aliases)) {
    if (v === cleanFrom) aliases[k] = cleanTo;
  }
  aliases[cleanFrom] = cleanTo;

  const db = getDb();
  const updatedRows = await db
    .update(meetingSegments)
    .set({ speaker: cleanTo })
    .where(
      and(
        eq(meetingSegments.meetingId, meeting.id),
        eq(meetingSegments.workspaceId, workspaceId),
        eq(meetingSegments.speaker, cleanFrom),
      ),
    )
    .returning({ id: meetingSegments.id });

  const nextCentroids = renameVoiceprintCentroids(meeting.speakerCentroids ?? [], cleanFrom, cleanTo);
  await db
    .update(meetings)
    .set({ speakerAliases: aliases, speakerCentroids: nextCentroids, updatedAt: new Date() })
    .where(and(eq(meetings.id, meeting.id), eq(meetings.workspaceId, workspaceId)));

  return { updated: updatedRows.length, aliases };
}

export async function stopMeeting(workspaceId: string, meetingId: string): Promise<MeetingSummary | null> {
  const meeting = await getMeetingById(workspaceId, meetingId);
  if (!meeting) return null;
  if (meeting.status === "ended") return meeting;

  const segs = await listSegments(workspaceId, meetingId);
  const durationMs = Math.max(meeting.durationMs, segs.at(-1)?.endMs ?? 0);
  const db = getDb();
  await db
    .update(meetings)
    .set({ status: "ended", durationMs, endedAt: new Date(), updatedAt: new Date() })
    .where(and(eq(meetings.id, meeting.id), eq(meetings.workspaceId, workspaceId)));

  const updated = await getMeetingById(workspaceId, meetingId);
  void dispatchWebhook(workspaceId, "meeting.ended", {
    meetingId: meeting.id,
    title: meeting.title,
    durationMs,
    segmentCount: segs.length,
  });
  return updated;
}

export async function generateMinutes(
  workspaceId: string,
  meetingId: string,
  language: Locale = "zh",
): Promise<MeetingMinutes> {
  const meeting = await getMeetingById(workspaceId, meetingId);
  if (!meeting) throw new AppError("meeting_not_found");
  const segs = await listSegments(workspaceId, meetingId);
  if (segs.length === 0) throw new AppError("no_transcript");

  const ts = (ms: number) =>
    `${String(Math.floor(ms / 60000)).padStart(2, "0")}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;

  const lines = segs.map((s) => {
    const sp = s.speaker ? `[${s.speaker}] ` : "";
    const tr = s.translation ? `\n  ${getMessages(language).meetingDefaults.translationLabel}${s.translation}` : "";
    return `[${ts(s.startMs)}] ${sp}${s.text}${tr}`;
  });

  const minutes = await generateMinutesFromTranscript(meeting.title, lines, language);
  const db = getDb();
  await db
    .update(meetings)
    .set({ minutes, title: minutes.title || meeting.title, updatedAt: new Date() })
    .where(and(eq(meetings.id, meeting.id), eq(meetings.workspaceId, workspaceId)));

  void dispatchWebhook(workspaceId, "minutes.ready", {
    meetingId: meeting.id,
    title: minutes.title,
    minutes,
  });

  return minutes;
}
