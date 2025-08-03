import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { parseConversation } from "./services/conversationParser";
import { generateMindMap, generateSummary } from "./services/openai";
import { conversationAnalysisSchema } from "@shared/schema";
import multer from "multer";
import { z } from "zod";

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['text/plain', 'application/json', 'text/csv'];
    const allowedExtensions = ['.txt', '.json', '.csv'];
    
    const hasValidType = allowedTypes.includes(file.mimetype);
    const hasValidExtension = allowedExtensions.some(ext => 
      file.originalname.toLowerCase().endsWith(ext)
    );
    
    if (hasValidType || hasValidExtension) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only .txt, .json, and .csv files are allowed.'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Upload and analyze conversation
  app.post("/api/conversations/analyze", upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const fileName = req.file.originalname;
      const content = req.file.buffer.toString('utf-8');

      // Parse the conversation
      const parsedMessages = parseConversation(content, fileName);
      
      if (parsedMessages.length === 0) {
        return res.status(400).json({ message: "No valid messages found in the uploaded file" });
      }

      // Generate mind map and summary using OpenAI
      const [mindMapData, summary] = await Promise.all([
        generateMindMap(parsedMessages),
        generateSummary(parsedMessages)
      ]);

      // Create conversation record
      const conversation = await storage.createConversation({
        userId: null, // For now, no user authentication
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
      console.error('Error analyzing conversation:', error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to analyze conversation" 
      });
    }
  });

  // Get conversation by ID
  app.get("/api/conversations/:id", async (req, res) => {
    try {
      const conversation = await storage.getConversation(req.params.id);
      
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }

      res.json(conversation);
    } catch (error) {
      console.error('Error fetching conversation:', error);
      res.status(500).json({ message: "Failed to fetch conversation" });
    }
  });

  // Export conversation data
  app.get("/api/conversations/:id/export/:format", async (req, res) => {
    try {
      const { id, format } = req.params;
      const conversation = await storage.getConversation(id);
      
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }

      switch (format) {
        case 'mindmap':
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Content-Disposition', `attachment; filename="mindmap-${id}.json"`);
          res.json(conversation.mindMapData);
          break;
          
        case 'summary':
          res.setHeader('Content-Type', 'text/plain');
          res.setHeader('Content-Disposition', `attachment; filename="summary-${id}.txt"`);
          res.send((conversation.summary as any)?.notebookLMFormat || '');
          break;
          
        case 'pdf':
          // For now, return JSON - in production would generate actual PDF
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Content-Disposition', `attachment; filename="report-${id}.json"`);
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
      console.error('Error exporting conversation:', error);
      res.status(500).json({ message: "Failed to export conversation" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
