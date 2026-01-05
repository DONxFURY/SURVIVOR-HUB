import { db } from "./db";
import {
  servers,
  adminUsers,
  type InsertServer,
  type Server,
  type AdminUser,
  type InsertAdminUser,
} from "@shared/schema";
import { eq, desc, and, ilike, sql } from "drizzle-orm";

export interface IStorage {
  getServers(params?: { platform?: string; category?: string; search?: string; isFeatured?: boolean }): Promise<Server[]>;
  getServer(id: number): Promise<Server | undefined>;
  createServer(server: InsertServer): Promise<Server>;
  updateServer(id: number, updates: Partial<InsertServer>): Promise<Server | undefined>;
  deleteServer(id: number): Promise<boolean>;
  incrementClickCount(id: number): Promise<void>;
  getAdminByUsername(username: string): Promise<AdminUser | undefined>;
  createAdmin(admin: InsertAdminUser): Promise<AdminUser>;
  getStats(): Promise<{ totalServers: number; byPlatform: Record<string, number>; byCategory: Record<string, number>; totalClicks: number }>;
}

export class DatabaseStorage implements IStorage {
  async getServers(params?: { platform?: string; category?: string; search?: string; isFeatured?: boolean }): Promise<Server[]> {
    const conditions = [];
    if (params?.platform) {
      conditions.push(eq(servers.platform, params.platform));
    }
    if (params?.category) {
      conditions.push(eq(servers.category, params.category));
    }
    if (params?.search) {
      conditions.push(ilike(servers.name, `%${params.search}%`));
    }
    if (params?.isFeatured !== undefined) {
      conditions.push(eq(servers.isFeatured, params.isFeatured));
    }

    return await db.select()
      .from(servers)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(servers.isFeatured), desc(servers.createdAt));
  }

  async getServer(id: number): Promise<Server | undefined> {
    const [server] = await db.select().from(servers).where(eq(servers.id, id));
    return server;
  }

  async createServer(insertServer: InsertServer): Promise<Server> {
    const [server] = await db.insert(servers).values(insertServer).returning();
    return server;
  }

  async updateServer(id: number, updates: Partial<InsertServer>): Promise<Server | undefined> {
    const [server] = await db.update(servers).set(updates).where(eq(servers.id, id)).returning();
    return server;
  }

  async deleteServer(id: number): Promise<boolean> {
    const result = await db.delete(servers).where(eq(servers.id, id)).returning();
    return result.length > 0;
  }

  async incrementClickCount(id: number): Promise<void> {
    await db.update(servers)
      .set({ clickCount: sql`${servers.clickCount} + 1` })
      .where(eq(servers.id, id));
  }

  async getAdminByUsername(username: string): Promise<AdminUser | undefined> {
    const [admin] = await db.select().from(adminUsers).where(eq(adminUsers.username, username));
    return admin;
  }

  async createAdmin(admin: InsertAdminUser): Promise<AdminUser> {
    const [created] = await db.insert(adminUsers).values(admin).returning();
    return created;
  }

  async getStats(): Promise<{ totalServers: number; byPlatform: Record<string, number>; byCategory: Record<string, number>; totalClicks: number }> {
    const allServers = await db.select().from(servers);
    const byPlatform: Record<string, number> = {};
    const byCategory: Record<string, number> = {};
    let totalClicks = 0;

    for (const server of allServers) {
      byPlatform[server.platform] = (byPlatform[server.platform] || 0) + 1;
      byCategory[server.category] = (byCategory[server.category] || 0) + 1;
      totalClicks += server.clickCount || 0;
    }

    return {
      totalServers: allServers.length,
      byPlatform,
      byCategory,
      totalClicks,
    };
  }
}

export const storage = new DatabaseStorage();
