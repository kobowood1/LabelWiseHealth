import { pgTable, text, serial, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  age: integer("age"),
  weight: integer("weight"),
  allergies: text("allergies").array(),
  medications: text("medications").array(),
  medicalConditions: text("medical_conditions").array(),
});

export const analyses = pgTable("analyses", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  imageUrl: text("image_url").notNull(),
  type: text("type").notNull(), // 'food' or 'medicine'
  analysis: jsonb("analysis").notNull(),
  createdAt: text("created_at").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const updateProfileSchema = createInsertSchema(users).pick({
  age: true,
  weight: true,
  allergies: true,
  medications: true,
  medicalConditions: true,
});

export const analysisSchema = createInsertSchema(analyses);

export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpdateProfile = z.infer<typeof updateProfileSchema>;
export type Analysis = typeof analyses.$inferSelect;
export type User = typeof users.$inferSelect;
