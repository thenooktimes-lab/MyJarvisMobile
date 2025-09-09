import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, integer, jsonb } from "drizzle-orm/pg-core";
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
  timestamp: timestamp("timestamp").notNull().default(sql`now()`),
  type: text("type").notNull(), // 'user' | 'jarvis'
  content: text("content").notNull(),
  language: text("language").default('en'),
});

export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  title: text("title").notNull(),
  description: text("description"),
  dueDate: timestamp("due_date"),
  completed: boolean("completed").default(false),
  priority: text("priority").default('medium'), // 'low' | 'medium' | 'high'
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const smartDevices = pgTable("smart_devices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  name: text("name").notNull(),
  type: text("type").notNull(), // 'light' | 'ac' | 'speaker' | 'tv' | 'thermostat'
  status: text("status").default('off'), // 'on' | 'off'
  value: integer("value"), // For dimmable lights, temperature, etc.
  icon: text("icon").notNull(),
});

export const systemSettings = pgTable("system_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).unique(),
  wakeWordEnabled: boolean("wake_word_enabled").default(true),
  ttsEnabled: boolean("tts_enabled").default(true),
  offlineMode: boolean("offline_mode").default(false),
  language: text("language").default('en'), // 'en' | 'hi' | 'hinglish'
  voiceType: text("voice_type").default('female'), // 'male' | 'female'
});

export const weatherCache = pgTable("weather_cache", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  location: text("location").notNull().unique(),
  data: jsonb("data").notNull(),
  lastUpdated: timestamp("last_updated").notNull().default(sql`now()`),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertConversationSchema = createInsertSchema(conversations).pick({
  type: true,
  content: true,
  language: true,
});

export const insertTaskSchema = createInsertSchema(tasks).pick({
  title: true,
  description: true,
  dueDate: true,
  priority: true,
});

export const insertSmartDeviceSchema = createInsertSchema(smartDevices).pick({
  name: true,
  type: true,
  icon: true,
});

export const insertSystemSettingsSchema = createInsertSchema(systemSettings).pick({
  wakeWordEnabled: true,
  ttsEnabled: true,
  offlineMode: true,
  language: true,
  voiceType: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type Conversation = typeof conversations.$inferSelect;

export type InsertTask = z.infer<typeof insertTaskSchema>;
export type Task = typeof tasks.$inferSelect;

export type InsertSmartDevice = z.infer<typeof insertSmartDeviceSchema>;
export type SmartDevice = typeof smartDevices.$inferSelect;

export type InsertSystemSettings = z.infer<typeof insertSystemSettingsSchema>;
export type SystemSettings = typeof systemSettings.$inferSelect;

export type WeatherData = typeof weatherCache.$inferSelect;
