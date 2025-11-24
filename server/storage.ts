import {
  users,
  classes,
  subjects,
  mediums,
  chapters,
  questionPapers,
  downloads,
  approvalRequests,
  type User,
  type UpsertUser,
  type Class,
  type InsertClass,
  type Subject,
  type InsertSubject,
  type Medium,
  type InsertMedium,
  type Chapter,
  type InsertChapter,
  type QuestionPaper,
  type InsertQuestionPaper,
  type Download,
  type ApprovalRequest,
  type InsertApprovalRequest,
} from "@shared/schema";
import { db } from "./db";
import { eq, or, like, desc, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;
  updateUserRole(id: string, role: string): Promise<User>;
  updateUserStatus(id: string, isActive: boolean): Promise<User>;

  // Class operations
  getAllClasses(): Promise<Class[]>;
  createClass(data: InsertClass): Promise<Class>;
  updateClass(id: string, data: Partial<InsertClass>): Promise<Class>;
  deleteClass(id: string): Promise<void>;

  // Subject operations
  getAllSubjects(): Promise<Subject[]>;
  createSubject(data: InsertSubject): Promise<Subject>;
  updateSubject(id: string, data: Partial<InsertSubject>): Promise<Subject>;
  deleteSubject(id: string): Promise<void>;

  // Medium operations
  getAllMediums(): Promise<Medium[]>;
  createMedium(data: InsertMedium): Promise<Medium>;
  updateMedium(id: string, data: Partial<InsertMedium>): Promise<Medium>;
  deleteMedium(id: string): Promise<void>;

  // Chapter operations
  getAllChapters(): Promise<Chapter[]>;
  createChapter(data: InsertChapter): Promise<Chapter>;
  updateChapter(id: string, data: Partial<InsertChapter>): Promise<Chapter>;
  deleteChapter(id: string): Promise<void>;

  // Question paper operations
  getAllQuestionPapers(filters?: {
    search?: string;
    classId?: string;
    subjectId?: string;
    mediumId?: string;
    chapterId?: string;
    year?: number;
    type?: string;
    sortBy?: "newest" | "oldest" | "downloads" | "title";
  }): Promise<QuestionPaper[]>;
  getQuestionPaperById(id: string): Promise<QuestionPaper | undefined>;
  createQuestionPaper(data: InsertQuestionPaper): Promise<QuestionPaper>;
  deleteQuestionPaper(id: string): Promise<void>;
  incrementDownloadCount(id: string): Promise<void>;

  // Download operations
  recordDownload(questionPaperId: string, userId: string): Promise<Download>;
  getDownloads(options?: { userId?: string; limit?: number }): Promise<Download[]>;
  getDownloadStats(): Promise<{
    totalDownloads: number;
    downloadsToday: number;
    topDownloadedPapers: Array<{ id: string; title: string; count: number }>;
  }>;

  // Favorites operations
  addFavorite(questionPaperId: string, userId: string): Promise<Favorite>;
  removeFavorite(questionPaperId: string, userId: string): Promise<void>;
  getFavorites(userId: string): Promise<QuestionPaper[]>;
  isFavorited(questionPaperId: string, userId: string): Promise<boolean>;

  // Approval request operations
  createApprovalRequest(data: InsertApprovalRequest): Promise<ApprovalRequest>;
  getApprovalRequests(status?: string): Promise<ApprovalRequest[]>;
  getApprovalRequestById(id: string): Promise<ApprovalRequest | undefined>;
  updateApprovalRequest(id: string, status: string, adminNotes?: string, reviewedBy?: string): Promise<ApprovalRequest>;

  // Stats operations
  getStats(): Promise<{
    totalQuestions: number;
    totalDownloads: number;
    totalUsers: number;
    totalCategories: number;
  }>;

  // Activity operations
  getRecentActivity(): Promise<Array<{ type: string; message: string; timestamp: Date }>>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async updateUserRole(id: string, role: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ role, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async updateUserStatus(id: string, isActive: boolean): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ isActive, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Class operations
  async getAllClasses(): Promise<Class[]> {
    return await db.select().from(classes).orderBy(classes.displayOrder, classes.name);
  }

  async createClass(data: InsertClass): Promise<Class> {
    const [cls] = await db.insert(classes).values(data).returning();
    return cls;
  }

  async updateClass(id: string, data: Partial<InsertClass>): Promise<Class> {
    const [cls] = await db
      .update(classes)
      .set(data)
      .where(eq(classes.id, id))
      .returning();
    return cls;
  }

  async deleteClass(id: string): Promise<void> {
    await db.delete(classes).where(eq(classes.id, id));
  }

  // Subject operations
  async getAllSubjects(): Promise<Subject[]> {
    return await db.select().from(subjects).orderBy(subjects.displayOrder, subjects.name);
  }

  async createSubject(data: InsertSubject): Promise<Subject> {
    const [subject] = await db.insert(subjects).values(data).returning();
    return subject;
  }

  async updateSubject(id: string, data: Partial<InsertSubject>): Promise<Subject> {
    const [subject] = await db
      .update(subjects)
      .set(data)
      .where(eq(subjects.id, id))
      .returning();
    return subject;
  }

  async deleteSubject(id: string): Promise<void> {
    await db.delete(subjects).where(eq(subjects.id, id));
  }

  // Medium operations
  async getAllMediums(): Promise<Medium[]> {
    return await db.select().from(mediums).orderBy(mediums.displayOrder, mediums.name);
  }

  async createMedium(data: InsertMedium): Promise<Medium> {
    const [medium] = await db.insert(mediums).values(data).returning();
    return medium;
  }

  async updateMedium(id: string, data: Partial<InsertMedium>): Promise<Medium> {
    const [medium] = await db
      .update(mediums)
      .set(data)
      .where(eq(mediums.id, id))
      .returning();
    return medium;
  }

  async deleteMedium(id: string): Promise<void> {
    await db.delete(mediums).where(eq(mediums.id, id));
  }

  // Chapter operations
  async getAllChapters(): Promise<Chapter[]> {
    return await db.select().from(chapters).orderBy(chapters.displayOrder, chapters.name);
  }

  async createChapter(data: InsertChapter): Promise<Chapter> {
    const [chapter] = await db.insert(chapters).values(data).returning();
    return chapter;
  }

  async updateChapter(id: string, data: Partial<InsertChapter>): Promise<Chapter> {
    const [chapter] = await db
      .update(chapters)
      .set(data)
      .where(eq(chapters.id, id))
      .returning();
    return chapter;
  }

  async deleteChapter(id: string): Promise<void> {
    await db.delete(chapters).where(eq(chapters.id, id));
  }

  // Question paper operations
  async getAllQuestionPapers(filters?: {
    search?: string;
    classId?: string;
    subjectId?: string;
    mediumId?: string;
    chapterId?: string;
    year?: number;
    type?: string;
    sortBy?: "newest" | "oldest" | "downloads" | "title";
  }): Promise<QuestionPaper[]> {
    let query = db
      .select()
      .from(questionPapers)
      .$dynamic();

    const conditions = [];

    if (filters?.search) {
      conditions.push(
        or(
          like(questionPapers.title, `%${filters.search}%`),
          like(questionPapers.description, `%${filters.search}%`),
          like(questionPapers.fileName, `%${filters.search}%`)
        )
      );
    }

    if (filters?.classId && filters.classId !== "all") {
      conditions.push(eq(questionPapers.classId, filters.classId));
    }

    if (filters?.subjectId && filters.subjectId !== "all") {
      conditions.push(eq(questionPapers.subjectId, filters.subjectId));
    }

    if (filters?.mediumId && filters.mediumId !== "all") {
      conditions.push(eq(questionPapers.mediumId, filters.mediumId));
    }

    if (filters?.chapterId && filters.chapterId !== "all") {
      conditions.push(eq(questionPapers.chapterId, filters.chapterId));
    }

    if (filters?.year) {
      conditions.push(eq(questionPapers.year, filters.year));
    }

    if (filters?.type && filters.type !== "all") {
      conditions.push(eq(questionPapers.type, filters.type));
    }

    if (conditions.length > 0) {
      query = query.where(conditions.length === 1 ? conditions[0] : sql`${sql.join(conditions, sql` AND `)}`);
    }

    // Apply sorting
    if (filters?.sortBy === "oldest") {
      query = query.orderBy(questionPapers.createdAt);
    } else if (filters?.sortBy === "downloads") {
      query = query.orderBy(desc(questionPapers.downloadCount));
    } else if (filters?.sortBy === "title") {
      query = query.orderBy(questionPapers.title);
    } else {
      query = query.orderBy(desc(questionPapers.createdAt));
    }

    return await query;
  }

  async getQuestionPaperById(id: string): Promise<QuestionPaper | undefined> {
    const [paper] = await db.select().from(questionPapers).where(eq(questionPapers.id, id));
    return paper;
  }

  async createQuestionPaper(data: InsertQuestionPaper): Promise<QuestionPaper> {
    const [paper] = await db.insert(questionPapers).values(data).returning();
    return paper;
  }

  async deleteQuestionPaper(id: string): Promise<void> {
    await db.delete(questionPapers).where(eq(questionPapers.id, id));
  }

  async incrementDownloadCount(id: string): Promise<void> {
    await db
      .update(questionPapers)
      .set({ downloadCount: sql`${questionPapers.downloadCount} + 1` })
      .where(eq(questionPapers.id, id));
  }

  // Download operations
  async recordDownload(questionPaperId: string, userId: string): Promise<Download> {
    const [download] = await db
      .insert(downloads)
      .values({ questionPaperId, userId })
      .returning();
    return download;
  }

  // Stats operations
  async getStats(): Promise<{
    totalQuestions: number;
    totalDownloads: number;
    totalUsers: number;
    totalCategories: number;
  }> {
    const [questionCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(questionPapers);

    const [downloadCount] = await db
      .select({ count: sql<number>`sum(${questionPapers.downloadCount})::int` })
      .from(questionPapers);

    const [userCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(users);

    const [classCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(classes);

    const [subjectCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(subjects);

    const [mediumCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(mediums);

    const totalCategories = (classCount?.count || 0) + (subjectCount?.count || 0) + (mediumCount?.count || 0);

    return {
      totalQuestions: questionCount?.count || 0,
      totalDownloads: downloadCount?.count || 0,
      totalUsers: userCount?.count || 0,
      totalCategories,
    };
  }

  // Activity operations
  async getRecentActivity(): Promise<Array<{ id: string; type: string; title: string; fileName: string; message: string; timestamp: Date; paperId?: string }>> {
    const recentPapers = await db
      .select()
      .from(questionPapers)
      .orderBy(desc(questionPapers.createdAt))
      .limit(10);

    const activity: Array<{ id: string; type: string; title: string; fileName: string; message: string; timestamp: Date; paperId?: string }> = [];

    recentPapers.forEach((paper, index) => {
      activity.push({
        id: `upload-${paper.id}-${index}`,
        type: "upload",
        title: paper.title,
        fileName: paper.fileName,
        message: `Question paper "${paper.title}" uploaded`,
        timestamp: paper.createdAt || new Date(),
        paperId: paper.id,
      });
    });

    return activity.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()).slice(0, 10);
  }

  // Approval request operations
  async createApprovalRequest(data: InsertApprovalRequest): Promise<ApprovalRequest> {
    const [request] = await db.insert(approvalRequests).values(data).returning();
    return request;
  }

  async getApprovalRequests(status?: string): Promise<ApprovalRequest[]> {
    if (status) {
      return await db.select().from(approvalRequests).where(eq(approvalRequests.status, status)).orderBy(desc(approvalRequests.requestedAt));
    }
    return await db.select().from(approvalRequests).orderBy(desc(approvalRequests.requestedAt));
  }

  async getApprovalRequestById(id: string): Promise<ApprovalRequest | undefined> {
    const [request] = await db.select().from(approvalRequests).where(eq(approvalRequests.id, id));
    return request;
  }

  async updateApprovalRequest(id: string, status: string, adminNotes?: string, reviewedBy?: string): Promise<ApprovalRequest> {
    const [updated] = await db
      .update(approvalRequests)
      .set({
        status,
        adminNotes: adminNotes || null,
        reviewedBy: reviewedBy || null,
        reviewedAt: new Date(),
      })
      .where(eq(approvalRequests.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
