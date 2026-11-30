import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const MEETING_TARGET_LANGS = ["auto", "zh", "en", "es", "ar", "ja", "de", "fr"] as const;
export type MeetingTargetLang = (typeof MEETING_TARGET_LANGS)[number];

export type MeetingMinutes = {
  title: string;
  summary: string;
  decisions: string[];
  actionItems: { text: string; owner?: string; due?: string; evidenceTs?: string }[];
  customerNeeds: string[];
  risks: string[];
  nextSteps: string[];
};

export type SpeakerCentroid = {
  label: string;
  sec: number;
  v: number[];
};

export const WEBHOOK_EVENTS = ["segment.created", "meeting.ended", "minutes.ready"] as const;
export type WebhookEvent = (typeof WEBHOOK_EVENTS)[number];

const ts = (name: string) => timestamp(name, { withTimezone: true });

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    email: text("email").notNull(),
    name: text("name").notNull().default(""),
    passwordHash: text("password_hash").notNull(),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("users_email_uq").on(t.email)],
);

export const workspaces = pgTable("workspaces", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  ownerUserId: uuid("owner_user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  createdAt: ts("created_at").notNull().defaultNow(),
});

export const apiKeys = pgTable(
  "api_keys",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    keyPrefix: text("key_prefix").notNull(),
    keyHash: text("key_hash").notNull(),
    lastUsedAt: ts("last_used_at"),
    revokedAt: ts("revoked_at"),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("api_keys_hash_uq").on(t.keyHash),
    index("api_keys_ws_idx").on(t.workspaceId),
  ],
);

export const webhooks = pgTable(
  "webhooks",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    secret: text("secret").notNull(),
    events: jsonb("events").$type<WebhookEvent[]>().notNull().default(["meeting.ended", "minutes.ready"]),
    active: boolean("active").notNull().default(true),
    lastStatus: integer("last_status"),
    lastDeliveredAt: ts("last_delivered_at"),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [index("webhooks_ws_idx").on(t.workspaceId)],
);

export const meetings = pgTable(
  "meetings",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    title: text("title").notNull().default("会议记录"),
    /** 免登录录音页的随机访问令牌，Agent 直接把 /live/{shareToken} 发给用户即可开录 */
    shareToken: text("share_token").notNull(),
    status: text("status").$type<"recording" | "ended">().notNull().default("recording"),
    consentConfirmed: boolean("consent_confirmed").notNull().default(false),
    translateEnabled: boolean("translate_enabled").notNull().default(true),
    targetLang: text("target_lang").$type<MeetingTargetLang>().notNull().default("auto"),
    speakerAliases: jsonb("speaker_aliases").$type<Record<string, string>>().notNull().default({}),
    speakerCentroids: jsonb("speaker_centroids").$type<SpeakerCentroid[]>().notNull().default([]),
    durationMs: integer("duration_ms").notNull().default(0),
    minutes: jsonb("minutes").$type<MeetingMinutes | null>(),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
    startedAt: ts("started_at").notNull().defaultNow(),
    endedAt: ts("ended_at"),
    createdAt: ts("created_at").notNull().defaultNow(),
    updatedAt: ts("updated_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("meetings_share_token_uq").on(t.shareToken),
    index("meetings_ws_idx").on(t.workspaceId, t.startedAt),
  ],
);

export const meetingSegments = pgTable(
  "meeting_segments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    meetingId: uuid("meeting_id")
      .notNull()
      .references(() => meetings.id, { onDelete: "cascade" }),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    seq: integer("seq").notNull(),
    startMs: integer("start_ms").notNull().default(0),
    endMs: integer("end_ms").notNull().default(0),
    speaker: text("speaker"),
    text: text("text").notNull(),
    translation: text("translation"),
    sourceLang: text("source_lang"),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("meeting_segments_meeting_seq_uq").on(t.meetingId, t.seq),
    index("meeting_segments_meeting_idx").on(t.meetingId, t.startMs),
  ],
);
