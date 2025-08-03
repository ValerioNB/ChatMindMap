import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const conversations = pgTable("conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  fileName: text("file_name").notNull(),
  originalContent: text("original_content").notNull(),
  parsedMessages: jsonb("parsed_messages").notNull(),
  mindMapData: jsonb("mind_map_data"),
  summary: jsonb("summary"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertConversationSchema = createInsertSchema(conversations).omit({
  id: true,
  createdAt: true,
});

export const conversationAnalysisSchema = z.object({
  fileName: z.string(),
  content: z.string(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type Conversation = typeof conversations.$inferSelect;
export type ConversationAnalysis = z.infer<typeof conversationAnalysisSchema>;

export interface ParsedMessage {
  id: string;
  sender: 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

export interface MindMapNode {
  id: string;
  label: string;
  type: 'central' | 'branch' | 'leaf';
  color: string;
  position: { x: number; y: number };
  children?: string[];
}

export interface MindMapData {
  nodes: MindMapNode[];
  edges: Array<{ id: string; source: string; target: string }>;
}

export interface ConversationSummary {
  mainObjective: string;
  themes: string[];
  keyPoints: string[];
  nextSteps: string[];
  notebookLMFormat: string;
}
