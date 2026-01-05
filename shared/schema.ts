import { pgTable, text, serial, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAdminUserSchema = createInsertSchema(adminUsers).omit({
  id: true,
  createdAt: true,
});

export type AdminUser = typeof adminUsers.$inferSelect;
export type InsertAdminUser = z.infer<typeof insertAdminUserSchema>;

export const servers = pgTable("servers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  platform: text("platform").notNull(), // 'PlayStation', 'Xbox'
  category: text("category").notNull(), // 'PVE', 'PVP', 'Roleplay'
  description: text("description").notNull(),
  connectionInfo: text("connection_info").notNull(), // Server name or IP
  discordUrl: text("discord_url"),
  imageUrl: text("image_url"), // Optional banner
  isFeatured: boolean("is_featured").default(false),
  clickCount: integer("click_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertServerSchema = createInsertSchema(servers).omit({
  id: true,
  createdAt: true,
  clickCount: true,
});

export type Server = typeof servers.$inferSelect;
export type InsertServer = z.infer<typeof insertServerSchema>;

export type CreateServerRequest = InsertServer;
export type ServerResponse = Server;
