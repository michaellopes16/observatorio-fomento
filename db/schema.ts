import { boolean, index, integer, pgTable, serial, text, uniqueIndex } from "drizzle-orm/pg-core";

export const profiles = pgTable("profiles", {
  email: text("email").primaryKey(), name: text("name").notNull(), institution: text("institution").notNull().default(""), campus: text("campus").notNull().default(""), role: text("role").notNull().default(""), areas: text("areas").notNull().default("[]"), agencies: text("agencies").notNull().default("[]"), dailyAlerts: boolean("daily_alerts").notNull().default(true), emailAlerts: boolean("email_alerts").notNull().default(false), updatedAt: text("updated_at").notNull(),
});
export const monitoredSources = pgTable("monitored_sources", {
  id: serial("id").primaryKey(), email: text("email").notNull(), name: text("name").notNull(), url: text("url").notNull(), active: boolean("active").notNull().default(true), updatedAt: text("updated_at").notNull(),
}, t => [index("idx_monitored_sources_email").on(t.email)]);
export const users = pgTable("users", {
  id: serial("id").primaryKey(), email: text("email").notNull(), name: text("name").notNull(), passwordHash: text("password_hash").notNull(), passwordSalt: text("password_salt").notNull(), role: text("role").notNull().default("user"), active: boolean("active").notNull().default(true), mustChangePassword: boolean("must_change_password").notNull().default(false), createdAt: text("created_at").notNull(),
}, t => [uniqueIndex("users_email_unique").on(t.email)]);
export const sessions = pgTable("sessions", {
  tokenHash: text("token_hash").primaryKey(), userId: integer("user_id").notNull(), expiresAt: text("expires_at").notNull(), createdAt: text("created_at").notNull(),
}, t => [index("idx_sessions_user").on(t.userId), index("idx_sessions_expiry").on(t.expiresAt)]);
export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(), userEmail: text("user_email").notNull(), notificationKey: text("notification_key").notNull(), title: text("title").notNull(), message: text("message").notNull(), url: text("url").notNull().default(""), read: boolean("is_read").notNull().default(false), createdAt: text("created_at").notNull(),
}, t => [uniqueIndex("notifications_user_key_unique").on(t.userEmail,t.notificationKey), index("idx_notifications_user").on(t.userEmail)]);
export const opportunities = pgTable("opportunities", {
  id: serial("id").primaryKey(), url: text("url").notNull(), pdfUrl: text("pdf_url").notNull().default(""), title: text("title").notNull(), agency: text("agency").notNull(), kind: text("kind").notNull(), area: text("area").notNull(), summary: text("summary").notNull(), published: text("published").notNull(), deadline: text("deadline").notNull(), deadlineIso: text("deadline_iso").notNull(), value: text("value").notNull(), docs: text("docs").notNull().default("[]"), featured: boolean("featured").notNull().default(false), active: boolean("active").notNull().default(true), sourceUrl: text("source_url").notNull(), verifiedAt: text("verified_at").notNull(),
}, t => [uniqueIndex("opportunities_url_unique").on(t.url), index("idx_opportunities_deadline").on(t.deadlineIso)]);
export const scanRuns = pgTable("scan_runs", {
  id: serial("id").primaryKey(), startedAt: text("started_at").notNull(), finishedAt: text("finished_at"), status: text("status").notNull(), sourcesChecked: integer("sources_checked").notNull().default(0), candidatesChecked: integer("candidates_checked").notNull().default(0), openFound: integer("open_found").notNull().default(0), error: text("error").notNull().default(""),
}, t => [index("idx_scan_runs_started").on(t.startedAt)]);
export const emailOutbox = pgTable("email_outbox", {
  id: serial("id").primaryKey(), recipientEmail: text("recipient_email").notNull(), eventKey: text("event_key").notNull(), subject: text("subject").notNull(), html: text("html").notNull(), plainText: text("plain_text").notNull(), status: text("status").notNull().default("pending"), createdAt: text("created_at").notNull(), sentAt: text("sent_at"), error: text("error").notNull().default(""),
}, t => [uniqueIndex("email_outbox_recipient_event_unique").on(t.recipientEmail,t.eventKey), index("idx_email_outbox_status").on(t.status)]);
