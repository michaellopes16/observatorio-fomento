CREATE TABLE "email_outbox" (
	"id" serial PRIMARY KEY NOT NULL,
	"recipient_email" text NOT NULL,
	"event_key" text NOT NULL,
	"subject" text NOT NULL,
	"html" text NOT NULL,
	"plain_text" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" text NOT NULL,
	"sent_at" text,
	"error" text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "monitored_sources" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"name" text NOT NULL,
	"url" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"updated_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_email" text NOT NULL,
	"notification_key" text NOT NULL,
	"title" text NOT NULL,
	"message" text NOT NULL,
	"url" text DEFAULT '' NOT NULL,
	"is_read" boolean DEFAULT false NOT NULL,
	"created_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "opportunities" (
	"id" serial PRIMARY KEY NOT NULL,
	"url" text NOT NULL,
	"pdf_url" text DEFAULT '' NOT NULL,
	"title" text NOT NULL,
	"agency" text NOT NULL,
	"kind" text NOT NULL,
	"area" text NOT NULL,
	"summary" text NOT NULL,
	"published" text NOT NULL,
	"deadline" text NOT NULL,
	"deadline_iso" text NOT NULL,
	"value" text NOT NULL,
	"docs" text DEFAULT '[]' NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"source_url" text NOT NULL,
	"verified_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "profiles" (
	"email" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"institution" text DEFAULT '' NOT NULL,
	"campus" text DEFAULT '' NOT NULL,
	"role" text DEFAULT '' NOT NULL,
	"areas" text DEFAULT '[]' NOT NULL,
	"agencies" text DEFAULT '[]' NOT NULL,
	"daily_alerts" boolean DEFAULT true NOT NULL,
	"email_alerts" boolean DEFAULT false NOT NULL,
	"updated_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "scan_runs" (
	"id" serial PRIMARY KEY NOT NULL,
	"started_at" text NOT NULL,
	"finished_at" text,
	"status" text NOT NULL,
	"sources_checked" integer DEFAULT 0 NOT NULL,
	"candidates_checked" integer DEFAULT 0 NOT NULL,
	"open_found" integer DEFAULT 0 NOT NULL,
	"error" text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"token_hash" text PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"expires_at" text NOT NULL,
	"created_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"name" text NOT NULL,
	"password_hash" text NOT NULL,
	"password_salt" text NOT NULL,
	"role" text DEFAULT 'user' NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"must_change_password" boolean DEFAULT false NOT NULL,
	"created_at" text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "email_outbox_recipient_event_unique" ON "email_outbox" USING btree ("recipient_email","event_key");--> statement-breakpoint
CREATE INDEX "idx_email_outbox_status" ON "email_outbox" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_monitored_sources_email" ON "monitored_sources" USING btree ("email");--> statement-breakpoint
CREATE UNIQUE INDEX "notifications_user_key_unique" ON "notifications" USING btree ("user_email","notification_key");--> statement-breakpoint
CREATE INDEX "idx_notifications_user" ON "notifications" USING btree ("user_email");--> statement-breakpoint
CREATE UNIQUE INDEX "opportunities_url_unique" ON "opportunities" USING btree ("url");--> statement-breakpoint
CREATE INDEX "idx_opportunities_deadline" ON "opportunities" USING btree ("deadline_iso");--> statement-breakpoint
CREATE INDEX "idx_scan_runs_started" ON "scan_runs" USING btree ("started_at");--> statement-breakpoint
CREATE INDEX "idx_sessions_user" ON "sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_sessions_expiry" ON "sessions" USING btree ("expires_at");--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_unique" ON "users" USING btree ("email");