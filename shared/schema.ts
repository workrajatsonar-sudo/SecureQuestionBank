import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (required for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role", { length: 20 }).notNull().default("user"), // "admin" or "user"
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// Classes table
export const classes = pgTable("classes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 100 }).notNull().unique(),
  displayOrder: integer("display_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertClassSchema = createInsertSchema(classes).omit({
  id: true,
  createdAt: true,
});
export type InsertClass = z.infer<typeof insertClassSchema>;
export type Class = typeof classes.$inferSelect;

// Subjects table
export const subjects = pgTable("subjects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 100 }).notNull().unique(),
  displayOrder: integer("display_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertSubjectSchema = createInsertSchema(subjects).omit({
  id: true,
  createdAt: true,
});
export type InsertSubject = z.infer<typeof insertSubjectSchema>;
export type Subject = typeof subjects.$inferSelect;

// Mediums table
export const mediums = pgTable("mediums", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 100 }).notNull().unique(),
  displayOrder: integer("display_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMediumSchema = createInsertSchema(mediums).omit({
  id: true,
  createdAt: true,
});
export type InsertMedium = z.infer<typeof insertMediumSchema>;
export type Medium = typeof mediums.$inferSelect;

// Chapters table
export const chapters = pgTable("chapters", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 200 }).notNull(),
  subjectId: varchar("subject_id").references(() => subjects.id, { onDelete: "cascade" }),
  displayOrder: integer("display_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertChapterSchema = createInsertSchema(chapters).omit({
  id: true,
  createdAt: true,
});
export type InsertChapter = z.infer<typeof insertChapterSchema>;
export type Chapter = typeof chapters.$inferSelect;

// Question papers table
export const questionPapers = pgTable("question_papers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title", { length: 300 }).notNull(),
  description: text("description"),
  fileName: varchar("file_name", { length: 300 }).notNull(),
  filePath: varchar("file_path", { length: 500 }).notNull(),
  fileSize: integer("file_size").notNull(), // in bytes
  classId: varchar("class_id").references(() => classes.id, { onDelete: "set null" }),
  subjectId: varchar("subject_id").references(() => subjects.id, { onDelete: "set null" }),
  mediumId: varchar("medium_id").references(() => mediums.id, { onDelete: "set null" }),
  chapterId: varchar("chapter_id").references(() => chapters.id, { onDelete: "set null" }),
  year: integer("year"),
  type: varchar("type", { length: 50 }), // e.g., "Practice", "Final", "Mid-term"
  uploadedBy: varchar("uploaded_by").references(() => users.id, { onDelete: "set null" }),
  downloadCount: integer("download_count").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertQuestionPaperSchema = createInsertSchema(questionPapers).omit({
  id: true,
  downloadCount: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  title: z.string().min(1, "Title is required").max(300),
  fileName: z.string().min(1),
  filePath: z.string().min(1),
  fileSize: z.number().min(1),
  year: z.number().min(1900).max(2100).optional().nullable(),
});
export type InsertQuestionPaper = z.infer<typeof insertQuestionPaperSchema>;
export type QuestionPaper = typeof questionPapers.$inferSelect;

// Downloads tracking table
export const downloads = pgTable("downloads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  questionPaperId: varchar("question_paper_id").references(() => questionPapers.id, { onDelete: "cascade" }),
  userId: varchar("user_id").references(() => users.id, { onDelete: "set null" }),
  downloadedAt: timestamp("downloaded_at").defaultNow(),
});

export type Download = typeof downloads.$inferSelect;

// Favorites/Bookmarks table
export const favorites = pgTable("favorites", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  questionPaperId: varchar("question_paper_id").notNull().references(() => questionPapers.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  addedAt: timestamp("added_at").defaultNow(),
});

export type Favorite = typeof favorites.$inferSelect;

// Relations
export const chaptersRelations = relations(chapters, ({ one }) => ({
  subject: one(subjects, {
    fields: [chapters.subjectId],
    references: [subjects.id],
  }),
}));

export const questionPapersRelations = relations(questionPapers, ({ one }) => ({
  class: one(classes, {
    fields: [questionPapers.classId],
    references: [classes.id],
  }),
  subject: one(subjects, {
    fields: [questionPapers.subjectId],
    references: [subjects.id],
  }),
  medium: one(mediums, {
    fields: [questionPapers.mediumId],
    references: [mediums.id],
  }),
  chapter: one(chapters, {
    fields: [questionPapers.chapterId],
    references: [chapters.id],
  }),
  uploader: one(users, {
    fields: [questionPapers.uploadedBy],
    references: [users.id],
  }),
}));

export const downloadsRelations = relations(downloads, ({ one }) => ({
  questionPaper: one(questionPapers, {
    fields: [downloads.questionPaperId],
    references: [questionPapers.id],
  }),
  user: one(users, {
    fields: [downloads.userId],
    references: [users.id],
  }),
}));

export const favoritesRelations = relations(favorites, ({ one }) => ({
  questionPaper: one(questionPapers, {
    fields: [favorites.questionPaperId],
    references: [questionPapers.id],
  }),
  user: one(users, {
    fields: [favorites.userId],
    references: [users.id],
  }),
}));

// Generated paper approval requests table
export const approvalRequests = pgTable("approval_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  paperTitle: varchar("paper_title", { length: 300 }).notNull(),
  paperSubject: varchar("paper_subject", { length: 100 }).notNull(),
  paperClass: varchar("paper_class", { length: 100 }).notNull(),
  paperContent: text("paper_content").notNull(),
  questionTypes: varchar("question_types", { length: 500 }).notNull(),
  difficulty: varchar("difficulty", { length: 20 }).notNull().default("medium"), // easy, medium, hard
  status: varchar("status", { length: 20 }).notNull().default("pending"), // pending, approved, rejected
  adminNotes: text("admin_notes"),
  requestedAt: timestamp("requested_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
  reviewedBy: varchar("reviewed_by").references(() => users.id, { onDelete: "set null" }),
});

export const insertApprovalRequestSchema = createInsertSchema(approvalRequests)
  .omit({
    id: true,
    requestedAt: true,
    reviewedAt: true,
  })
  .extend({
    adminNotes: z.string().nullable().optional(),
    reviewedBy: z.string().nullable().optional(),
  });
export type InsertApprovalRequest = z.infer<typeof insertApprovalRequestSchema>;
export type ApprovalRequest = typeof approvalRequests.$inferSelect;

export const approvalRequestsRelations = relations(approvalRequests, ({ one }) => ({
  user: one(users, {
    fields: [approvalRequests.userId],
    references: [users.id],
  }),
  reviewer: one(users, {
    fields: [approvalRequests.reviewedBy],
    references: [users.id],
  }),
}));
