CREATE TABLE IF NOT EXISTS "users" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "email" text NOT NULL,
  "name" text DEFAULT '' NOT NULL,
  "password_hash" text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "users_email_uq" ON "users" USING btree ("email");
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "workspaces" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "name" text NOT NULL,
  "owner_user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "api_keys" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "workspace_id" uuid NOT NULL REFERENCES "workspaces"("id") ON DELETE cascade,
  "name" text NOT NULL,
  "key_prefix" text NOT NULL,
  "key_hash" text NOT NULL,
  "last_used_at" timestamp with time zone,
  "revoked_at" timestamp with time zone,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "api_keys_hash_uq" ON "api_keys" USING btree ("key_hash");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "api_keys_ws_idx" ON "api_keys" USING btree ("workspace_id");
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "webhooks" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "workspace_id" uuid NOT NULL REFERENCES "workspaces"("id") ON DELETE cascade,
  "url" text NOT NULL,
  "secret" text NOT NULL,
  "events" jsonb DEFAULT '["meeting.ended","minutes.ready"]'::jsonb NOT NULL,
  "active" boolean DEFAULT true NOT NULL,
  "last_status" integer,
  "last_delivered_at" timestamp with time zone,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "webhooks_ws_idx" ON "webhooks" USING btree ("workspace_id");
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "meetings" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "workspace_id" uuid NOT NULL REFERENCES "workspaces"("id") ON DELETE cascade,
  "title" text DEFAULT '会议记录' NOT NULL,
  "share_token" text NOT NULL,
  "status" text DEFAULT 'recording' NOT NULL,
  "consent_confirmed" boolean DEFAULT false NOT NULL,
  "translate_enabled" boolean DEFAULT true NOT NULL,
  "target_lang" text DEFAULT 'auto' NOT NULL,
  "speaker_aliases" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "speaker_centroids" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "duration_ms" integer DEFAULT 0 NOT NULL,
  "minutes" jsonb,
  "metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "started_at" timestamp with time zone DEFAULT now() NOT NULL,
  "ended_at" timestamp with time zone,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "meetings_share_token_uq" ON "meetings" USING btree ("share_token");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "meetings_ws_idx" ON "meetings" USING btree ("workspace_id", "started_at");
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "meeting_segments" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "meeting_id" uuid NOT NULL REFERENCES "meetings"("id") ON DELETE cascade,
  "workspace_id" uuid NOT NULL REFERENCES "workspaces"("id") ON DELETE cascade,
  "seq" integer NOT NULL,
  "start_ms" integer DEFAULT 0 NOT NULL,
  "end_ms" integer DEFAULT 0 NOT NULL,
  "speaker" text,
  "text" text NOT NULL,
  "translation" text,
  "source_lang" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "meeting_segments_meeting_seq_uq" ON "meeting_segments" USING btree ("meeting_id", "seq");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "meeting_segments_meeting_idx" ON "meeting_segments" USING btree ("meeting_id", "start_ms");
