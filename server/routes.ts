import type { Express, Request, Response, NextFunction } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import bcrypt from "bcrypt";

const loginSchema = z.object({
  username: z.string().min(1, "Username required"),
  password: z.string().min(1, "Password required"),
});

const serverUpdateSchema = z.object({
  isFeatured: z.boolean().optional(),
  name: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  platform: z.enum(["PlayStation", "Xbox"]).optional(),
  category: z.enum(["PVE", "PVP", "Roleplay"]).optional(),
  connectionInfo: z.string().min(1).optional(),
  discordUrl: z.string().url().optional().nullable(),
  imageUrl: z.string().url().optional().nullable(),
});

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.session.adminId) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get(api.servers.list.path, async (req, res) => {
    const platform = req.query.platform as string | undefined;
    const category = req.query.category as string | undefined;
    const search = req.query.search as string | undefined;
    
    const servers = await storage.getServers({ platform, category, search });
    res.json(servers);
  });

  app.get(api.servers.get.path, async (req, res) => {
    const server = await storage.getServer(Number(req.params.id));
    if (!server) {
      return res.status(404).json({ message: 'Server not found' });
    }
    res.json(server);
  });

  app.post(api.servers.create.path, async (req, res) => {
    try {
      const input = api.servers.create.input.parse(req.body);
      const server = await storage.createServer(input);
      res.status(201).json(server);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.post('/api/servers/:id/click', async (req, res) => {
    await storage.incrementClickCount(Number(req.params.id));
    res.json({ success: true });
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);

      const admin = await storage.getAdminByUsername(username);
      if (!admin) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const validPassword = await bcrypt.compare(password, admin.password);
      if (!validPassword) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      req.session.adminId = admin.id;
      req.session.adminUsername = admin.username;
      res.json({ success: true, username: admin.username });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    req.session.destroy(() => {
      res.json({ success: true });
    });
  });

  app.get('/api/auth/me', (req, res) => {
    if (req.session.adminId) {
      res.json({ loggedIn: true, username: req.session.adminUsername });
    } else {
      res.json({ loggedIn: false });
    }
  });

  app.get('/api/admin/stats', requireAdmin, async (req, res) => {
    const stats = await storage.getStats();
    res.json(stats);
  });

  app.get('/api/admin/servers', requireAdmin, async (req, res) => {
    const servers = await storage.getServers();
    res.json(servers);
  });

  app.patch('/api/admin/servers/:id', requireAdmin, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const updates = serverUpdateSchema.parse(req.body);
      const server = await storage.updateServer(id, updates);
      if (!server) {
        return res.status(404).json({ message: 'Server not found' });
      }
      res.json(server);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete('/api/admin/servers/:id', requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    const deleted = await storage.deleteServer(id);
    if (!deleted) {
      return res.status(404).json({ message: 'Server not found' });
    }
    res.json({ success: true });
  });

  // Seed data and create default admin
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existingAdmin = await storage.getAdminByUsername('admin');
  if (!existingAdmin) {
    const defaultPassword = process.env.ADMIN_PASSWORD || 'admin123';
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);
    await storage.createAdmin({ username: 'admin', password: hashedPassword });
    console.log("Default admin user created");
  }

  const existing = await storage.getServers();
  if (existing.length === 0) {
    const seeds = [
      {
        name: "Chernarus Survivors [PS4/5]",
        platform: "PlayStation",
        category: "PVE",
        description: "A friendly PVE community with trading zones and weekly events. No KOS.",
        connectionInfo: "Search 'Chernarus Survivors' in community tab",
        discordUrl: "https://discord.gg/example",
        isFeatured: true,
      },
      {
        name: "XBOX WARZONE PVP",
        platform: "Xbox",
        category: "PVP",
        description: "High loot, full cars, weekend raids. Join the warzone!",
        connectionInfo: "WARZONE PVP 100x Loot",
        discordUrl: "https://discord.gg/example",
        isFeatured: true,
      },
      {
        name: "The Walking Dead RP",
        platform: "PlayStation",
        category: "Roleplay",
        description: "Serious RP server based on TWD universe. Whitelist only.",
        connectionInfo: "TWD RP - Apply on Discord",
        discordUrl: "https://discord.gg/example",
        isFeatured: false,
      },
      {
        name: "Livonia Hardcore Survival",
        platform: "Xbox",
        category: "PVE",
        description: "Reduced loot, harsher weather, more zombies. For true survivors.",
        connectionInfo: "Livonia Hardcore",
        discordUrl: "https://discord.gg/example",
        isFeatured: false,
      }
    ];

    for (const seed of seeds) {
      await storage.createServer(seed);
    }
    console.log("Database seeded!");
  }
}
