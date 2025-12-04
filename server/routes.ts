import dotenv from "dotenv";
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertReportSchema, updateSectionSchema, aiGenerateSchema } from "@shared/schema";
import OpenAI from "openai";

dotenv.config();

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get("/api/report", async (req, res) => {
    try {
      const report = await storage.getReport();
      if (!report) {
        return res.status(404).json({ message: "No report found" });
      }
      res.json(report);
    } catch (error) {
      console.error("Error fetching report:", error);
      res.status(500).json({ message: "Failed to fetch report" });
    }
  });

  app.post("/api/report", async (req, res) => {
    try {
      const parsed = insertReportSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ 
          message: "Invalid report data", 
          errors: parsed.error.errors 
        });
      }

      const report = await storage.createReport(parsed.data);
      res.status(201).json(report);
    } catch (error) {
      console.error("Error creating report:", error);
      res.status(500).json({ message: "Failed to create report" });
    }
  });

  app.patch("/api/report/chapters/:chapterId/sections/:sectionId", async (req, res) => {
    try {
      const chapterId = parseInt(req.params.chapterId, 10);
      const sectionId = req.params.sectionId;

      if (isNaN(chapterId)) {
        return res.status(400).json({ message: "Invalid chapter ID" });
      }

      const parsed = updateSectionSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ 
          message: "Invalid section data", 
          errors: parsed.error.errors 
        });
      }

      const section = await storage.updateSection(chapterId, sectionId, parsed.data);
      res.json(section);
    } catch (error) {
      console.error("Error updating section:", error);
      res.status(500).json({ message: "Failed to update section" });
    }
  });

  app.post("/api/ai/generate", async (req, res) => {
    try {
      const parsed = aiGenerateSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ 
          message: "Invalid request", 
          errors: parsed.error.errors 
        });
      }

      const { chapterId, sectionId, prompt, context } = parsed.data;

      const section = await storage.getSection(chapterId, sectionId);
      if (!section) {
        return res.status(404).json({ message: "Section not found" });
      }

      const systemPrompt = `You are an expert nuclear engineer and technical writer specializing in NRC Safety Analysis Reports (SARs). You are helping to draft content for a nuclear facility licensing application.

Current section: ${section.title}
Regulatory basis: ${section.regulatoryBasis || "Not specified"}
Section guidance: ${section.guidance || "Not specified"}

Write professional, technically accurate content suitable for NRC review. Use formal technical language, reference applicable regulations, and include appropriate detail for the nuclear industry. Format the content with clear paragraphs and use technical terminology correctly.`;

      const userPrompt = context 
        ? `Based on the following existing content:\n\n${context}\n\nUser request: ${prompt}`
        : prompt;

      const response = await openai.chat.completions.create({
        model: "gpt-4.1-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        max_completion_tokens: 2048,
      });

      const generatedContent = response.choices[0]?.message?.content || "";

      res.json({ content: generatedContent });
    } catch (error) {
      console.error("Error generating AI content:", error);
      res.status(500).json({ message: "Failed to generate content" });
    }
  });

  app.post("/api/export", async (req, res) => {
    try {
      const { format, includeTableOfContents, includeAppendices, chapters } = req.body;

      const report = await storage.getReport();
      if (!report) {
        return res.status(404).json({ message: "No report found" });
      }

      const selectedChapters = report.chapters.filter((ch) =>
        chapters.includes(ch.id)
      );

      let content = "";
      
      content += `${report.title}\n`;
      content += `${"=".repeat(report.title.length)}\n\n`;
      content += `Facility: ${report.facilityName}\n`;
      content += `Applicant: ${report.applicantName}\n`;
      content += `Reactor Type: ${report.reactorType}\n`;
      if (report.thermalPower) {
        content += `Thermal Power: ${report.thermalPower} MWt\n`;
      }
      if (report.docketNumber) {
        content += `Docket Number: ${report.docketNumber}\n`;
      }
      content += `\nGenerated: ${new Date().toISOString()}\n`;
      content += `\n${"=".repeat(50)}\n\n`;

      if (includeTableOfContents) {
        content += "TABLE OF CONTENTS\n";
        content += `${"-".repeat(17)}\n\n`;
        selectedChapters.forEach((chapter) => {
          content += `Chapter ${chapter.id}: ${chapter.title}\n`;
          chapter.sections.forEach((section) => {
            content += `    ${section.title}\n`;
          });
        });
        content += `\n${"=".repeat(50)}\n\n`;
      }

      selectedChapters.forEach((chapter) => {
        content += `\nCHAPTER ${chapter.id}: ${chapter.title.toUpperCase()}\n`;
        content += `${"-".repeat(50)}\n\n`;

        chapter.sections.forEach((section) => {
          content += `${section.title}\n`;
          content += `${"-".repeat(section.title.length)}\n\n`;
          
          if (section.content) {
            content += `${section.content}\n\n`;
          } else {
            content += "[Content not yet provided]\n\n";
          }

          if (section.regulatoryBasis) {
            content += `Regulatory Basis: ${section.regulatoryBasis}\n\n`;
          }
        });
      });

      if (includeAppendices) {
        content += `\n${"=".repeat(50)}\n`;
        content += "APPENDICES\n";
        content += `${"-".repeat(10)}\n\n`;
        content += "[Appendices would be included here]\n";
      }

      const filename = `${report.title.replace(/[^a-zA-Z0-9]/g, "_")}.${format === "pdf" ? "txt" : "txt"}`;
      
      res.setHeader("Content-Type", "text/plain");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      res.send(content);
    } catch (error) {
      console.error("Error exporting report:", error);
      res.status(500).json({ message: "Failed to export report" });
    }
  });

  return httpServer;
}
