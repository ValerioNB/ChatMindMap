var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// server/index.ts
import express2 from "express";

// server/routes.ts
import { createServer } from "http";

// shared/schema.ts
var schema_exports = {};
__export(schema_exports, {
  conversationAnalysisSchema: () => conversationAnalysisSchema,
  conversations: () => conversations,
  insertConversationSchema: () => insertConversationSchema,
  insertUserSchema: () => insertUserSchema,
  users: () => users
});
import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
var users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull()
});
var conversations = pgTable("conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  fileName: text("file_name").notNull(),
  originalContent: text("original_content").notNull(),
  parsedMessages: jsonb("parsed_messages").notNull(),
  mindMapData: jsonb("mind_map_data"),
  summary: jsonb("summary"),
  createdAt: timestamp("created_at").defaultNow()
});
var insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true
});
var insertConversationSchema = createInsertSchema(conversations).omit({
  id: true,
  createdAt: true
});
var conversationAnalysisSchema = z.object({
  fileName: z.string(),
  content: z.string()
});

// server/db.ts
import { Pool, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";
neonConfig.webSocketConstructor = ws;
if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?"
  );
}
var pool = new Pool({ connectionString: process.env.DATABASE_URL });
var db = drizzle({ client: pool, schema: schema_exports });

// server/storage.ts
import { eq } from "drizzle-orm";
var DatabaseStorage = class {
  async getUser(id) {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || void 0;
  }
  async getUserByUsername(username) {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || void 0;
  }
  async createUser(insertUser) {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }
  async createConversation(insertConversation) {
    const [conversation] = await db.insert(conversations).values(insertConversation).returning();
    return conversation;
  }
  async getConversation(id) {
    const [conversation] = await db.select().from(conversations).where(eq(conversations.id, id));
    return conversation || void 0;
  }
  async getUserConversations(userId) {
    return await db.select().from(conversations).where(eq(conversations.userId, userId));
  }
  async updateConversation(id, updates) {
    const [updatedConversation] = await db.update(conversations).set(updates).where(eq(conversations.id, id)).returning();
    return updatedConversation || void 0;
  }
};
var storage = new DatabaseStorage();

// server/services/conversationParser.ts
import { randomUUID } from "crypto";
function parseConversation(content, fileName) {
  const fileExtension = fileName.split(".").pop()?.toLowerCase();
  switch (fileExtension) {
    case "json":
      return parseJsonConversation(content);
    case "txt":
      return parseTextConversation(content);
    case "csv":
      return parseCsvConversation(content);
    default:
      throw new Error(`Unsupported file format: ${fileExtension}`);
  }
}
function parseJsonConversation(content) {
  try {
    const data = JSON.parse(content);
    if (data.conversations && Array.isArray(data.conversations)) {
      const messages = [];
      for (const conversation of data.conversations) {
        if (conversation.mapping) {
          for (const [key, value] of Object.entries(conversation.mapping)) {
            const msg = value;
            if (msg.message && msg.message.content && msg.message.content.parts) {
              const role = msg.message.author?.role;
              if (role === "user" || role === "assistant") {
                messages.push({
                  id: randomUUID(),
                  sender: role === "user" ? "user" : "assistant",
                  content: msg.message.content.parts.join(" "),
                  timestamp: msg.message.create_time ? new Date(msg.message.create_time * 1e3).toISOString() : void 0
                });
              }
            }
          }
        }
      }
      return messages;
    }
    if (Array.isArray(data)) {
      return data.map((msg) => ({
        id: msg.id || randomUUID(),
        sender: msg.sender === "user" ? "user" : "assistant",
        content: msg.content || msg.message || "",
        timestamp: msg.timestamp
      }));
    }
    throw new Error("Unrecognized JSON format");
  } catch (error) {
    throw new Error("Invalid JSON format: " + error.message);
  }
}
function parseTextConversation(content) {
  const lines = content.split("\n").filter((line) => line.trim());
  const messages = [];
  for (const line of lines) {
    const userMatch = line.match(/^(User|You|Human):\s*(.+)$/i);
    const assistantMatch = line.match(/^(Assistant|ChatGPT|AI):\s*(.+)$/i);
    if (userMatch) {
      messages.push({
        id: randomUUID(),
        sender: "user",
        content: userMatch[2].trim()
      });
    } else if (assistantMatch) {
      messages.push({
        id: randomUUID(),
        sender: "assistant",
        content: assistantMatch[2].trim()
      });
    } else if (line.trim()) {
      messages.push({
        id: randomUUID(),
        sender: "user",
        content: line.trim()
      });
    }
  }
  return messages;
}
function parseCsvConversation(content) {
  const lines = content.split("\n").filter((line) => line.trim());
  const messages = [];
  const startIndex = lines[0]?.toLowerCase().includes("sender") ? 1 : 0;
  for (let i = startIndex; i < lines.length; i++) {
    const parts = lines[i].split(",").map((part) => part.trim().replace(/^"|"$/g, ""));
    if (parts.length >= 2) {
      const sender = parts[0].toLowerCase();
      const content2 = parts[1];
      const timestamp2 = parts[2];
      messages.push({
        id: randomUUID(),
        sender: sender === "user" || sender === "you" || sender === "human" ? "user" : "assistant",
        content: content2,
        timestamp: timestamp2
      });
    }
  }
  return messages;
}

// server/services/openai.ts
import OpenAI from "openai";
var openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});
async function generateMindMap(messages) {
  try {
    const conversationText = messages.map((msg) => `${msg.sender}: ${msg.content}`).join("\n");
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are an expert at analyzing conversations and creating mind maps. 
          Analyze the conversation and create a mind map structure with nodes and connections.
          Return a JSON object with 'nodes' array and 'edges' array.
          Each node should have: id, label, type (central/branch/leaf), color, position {x, y}.
          Each edge should have: id, source, target.
          Create a hierarchical structure with one central topic and related branches.`
        },
        {
          role: "user",
          content: `Create a mind map for this conversation:

${conversationText}`
        }
      ],
      response_format: { type: "json_object" }
    });
    const result = JSON.parse(response.choices[0].message.content || "{}");
    return {
      nodes: result.nodes || [],
      edges: result.edges || []
    };
  } catch (error) {
    throw new Error("Failed to generate mind map: " + error.message);
  }
}
async function generateSummary(messages) {
  try {
    const conversationText = messages.map((msg) => `${msg.sender}: ${msg.content}`).join("\n");
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are an expert at analyzing conversations and creating structured summaries.
          Analyze the conversation and extract:
          - mainObjective: The main goal or purpose discussed
          - themes: Array of key themes discussed
          - keyPoints: Array of important points and decisions
          - nextSteps: Array of action items or next steps
          - notebookLMFormat: A formatted summary suitable for NotebookLM
          Return as JSON object.`
        },
        {
          role: "user",
          content: `Analyze this conversation and create a structured summary:

${conversationText}`
        }
      ],
      response_format: { type: "json_object" }
    });
    const result = JSON.parse(response.choices[0].message.content || "{}");
    return {
      mainObjective: result.mainObjective || "",
      themes: result.themes || [],
      keyPoints: result.keyPoints || [],
      nextSteps: result.nextSteps || [],
      notebookLMFormat: result.notebookLMFormat || ""
    };
  } catch (error) {
    throw new Error("Failed to generate summary: " + error.message);
  }
}

// server/routes.ts
import multer from "multer";
var upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024
    // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["text/plain", "application/json", "text/csv"];
    const allowedExtensions = [".txt", ".json", ".csv"];
    const hasValidType = allowedTypes.includes(file.mimetype);
    const hasValidExtension = allowedExtensions.some(
      (ext) => file.originalname.toLowerCase().endsWith(ext)
    );
    if (hasValidType || hasValidExtension) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only .txt, .json, and .csv files are allowed."));
    }
  }
});
async function registerRoutes(app2) {
  app2.post("/api/conversations/analyze", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      const fileName = req.file.originalname;
      const content = req.file.buffer.toString("utf-8");
      const parsedMessages = parseConversation(content, fileName);
      if (parsedMessages.length === 0) {
        return res.status(400).json({ message: "No valid messages found in the uploaded file" });
      }
      const [mindMapData, summary] = await Promise.all([
        generateMindMap(parsedMessages),
        generateSummary(parsedMessages)
      ]);
      const conversation = await storage.createConversation({
        userId: null,
        // For now, no user authentication
        fileName,
        originalContent: content,
        parsedMessages,
        mindMapData,
        summary
      });
      res.json({
        id: conversation.id,
        fileName,
        messageCount: parsedMessages.length,
        wordCount: content.split(/\s+/).length,
        mindMapData,
        summary,
        parsedMessages
      });
    } catch (error) {
      console.error("Error analyzing conversation:", error);
      res.status(500).json({
        message: error instanceof Error ? error.message : "Failed to analyze conversation"
      });
    }
  });
  app2.get("/api/conversations/:id", async (req, res) => {
    try {
      const conversation = await storage.getConversation(req.params.id);
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }
      res.json(conversation);
    } catch (error) {
      console.error("Error fetching conversation:", error);
      res.status(500).json({ message: "Failed to fetch conversation" });
    }
  });
  app2.get("/api/conversations/:id/export/:format", async (req, res) => {
    try {
      const { id, format } = req.params;
      const conversation = await storage.getConversation(id);
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }
      switch (format) {
        case "mindmap":
          res.setHeader("Content-Type", "application/json");
          res.setHeader("Content-Disposition", `attachment; filename="mindmap-${id}.json"`);
          res.json(conversation.mindMapData);
          break;
        case "summary":
          res.setHeader("Content-Type", "text/plain");
          res.setHeader("Content-Disposition", `attachment; filename="summary-${id}.txt"`);
          res.send(conversation.summary?.notebookLMFormat || "");
          break;
        case "pdf":
          res.setHeader("Content-Type", "application/json");
          res.setHeader("Content-Disposition", `attachment; filename="report-${id}.json"`);
          res.json({
            fileName: conversation.fileName,
            summary: conversation.summary,
            mindMapData: conversation.mindMapData,
            messages: conversation.parsedMessages
          });
          break;
        default:
          res.status(400).json({ message: "Invalid export format" });
      }
    } catch (error) {
      console.error("Error exporting conversation:", error);
      res.status(500).json({ message: "Failed to export conversation" });
    }
  });
  const httpServer = createServer(app2);
  return httpServer;
}

// server/vite.ts
import express from "express";
import fs from "fs";
import path2 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path2.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path2.resolve(distPath, "index.html"));
  });
}

// server/index.ts
var app = express2();
app.use(express2.json());
app.use(express2.urlencoded({ extended: false }));
app.use((req, res, next) => {
  const start = Date.now();
  const path3 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path3.startsWith("/api")) {
      let logLine = `${req.method} ${path3} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  const server = await registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true
  }, () => {
    log(`serving on port ${port}`);
  });
})();
