import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { analyzeLabel } from "./ai";
import { updateProfileSchema } from "@shared/schema";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

function ensureAuthenticated(req: any, res: any, next: any) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: "Unauthorized" });
}

export async function registerRoutes(app: Express): Promise<Server> {
  setupAuth(app);

  app.patch("/api/profile", ensureAuthenticated, async (req, res) => {
    try {
      const profileData = updateProfileSchema.parse(req.body);
      const updatedUser = await storage.updateUserProfile(req.user!.id, profileData);
      res.json(updatedUser);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/analyze", ensureAuthenticated, upload.single("image"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No image provided" });
      }

      const type = req.body.type as "food" | "medicine";
      if (!["food", "medicine"].includes(type)) {
        return res.status(400).json({ message: "Invalid analysis type" });
      }

      const base64Image = req.file.buffer.toString("base64");
      const analysis = await analyzeLabel(base64Image, type, req.user);

      const result = await storage.createAnalysis({
        userId: req.user!.id,
        imageUrl: `data:${req.file.mimetype};base64,${base64Image}`,
        type,
        analysis,
        createdAt: new Date().toISOString(),
      });

      res.json(result);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/analyses", ensureAuthenticated, async (req, res) => {
    try {
      const analyses = await storage.getUserAnalyses(req.user!.id);
      res.json(analyses);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
