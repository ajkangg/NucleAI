import { randomUUID } from "crypto";
import { 
  type Report, 
  type InsertReport, 
  type Section, 
  type UpdateSection,
  type Chapter,
  NRC_CHAPTERS, 
  getDefaultSectionsForChapter,
  SectionStatus 
} from "@shared/schema";

export interface IStorage {
  getReport(): Promise<Report | null>;
  createReport(report: InsertReport): Promise<Report>;
  updateSection(chapterId: number, sectionId: string, update: UpdateSection): Promise<Section>;
  getSection(chapterId: number, sectionId: string): Promise<Section | null>;
}

export class MemStorage implements IStorage {
  private report: Report | null = null;

  async getReport(): Promise<Report | null> {
    return this.report;
  }

  async createReport(insertReport: InsertReport): Promise<Report> {
    const now = new Date().toISOString();
    
    const chapters: Chapter[] = NRC_CHAPTERS.map((ch) => ({
      id: ch.id,
      title: ch.title,
      shortTitle: ch.shortTitle,
      description: "",
      sections: getDefaultSectionsForChapter(ch.id),
      status: SectionStatus.NOT_STARTED,
      completionPercentage: 0,
    }));

    this.report = {
      id: randomUUID(),
      title: insertReport.title,
      facilityName: insertReport.facilityName,
      docketNumber: insertReport.docketNumber,
      applicantName: insertReport.applicantName,
      reactorType: insertReport.reactorType,
      thermalPower: insertReport.thermalPower,
      chapters,
      createdAt: now,
      updatedAt: now,
      overallProgress: 0,
    };

    return this.report;
  }

  async updateSection(chapterId: number, sectionId: string, update: UpdateSection): Promise<Section> {
    if (!this.report) {
      throw new Error("No report exists");
    }

    const chapter = this.report.chapters.find((c) => c.id === chapterId);
    if (!chapter) {
      throw new Error(`Chapter ${chapterId} not found`);
    }

    const sectionIndex = chapter.sections.findIndex((s) => s.id === sectionId);
    if (sectionIndex === -1) {
      throw new Error(`Section ${sectionId} not found in chapter ${chapterId}`);
    }

    const section = chapter.sections[sectionIndex];
    const updatedSection: Section = {
      ...section,
      content: update.content !== undefined ? update.content : section.content,
      status: update.status !== undefined ? update.status : section.status,
    };

    chapter.sections[sectionIndex] = updatedSection;

    const completedSections = chapter.sections.filter(
      (s) => s.status === SectionStatus.COMPLETED
    ).length;
    chapter.completionPercentage = Math.round(
      (completedSections / chapter.sections.length) * 100
    );

    if (chapter.sections.every((s) => s.status === SectionStatus.COMPLETED)) {
      chapter.status = SectionStatus.COMPLETED;
    } else if (chapter.sections.some((s) => s.status !== SectionStatus.NOT_STARTED)) {
      chapter.status = SectionStatus.IN_PROGRESS;
    }

    const totalSections = this.report.chapters.reduce(
      (acc, ch) => acc + ch.sections.length,
      0
    );
    const totalCompleted = this.report.chapters.reduce(
      (acc, ch) =>
        acc + ch.sections.filter((s) => s.status === SectionStatus.COMPLETED).length,
      0
    );
    this.report.overallProgress = Math.round((totalCompleted / totalSections) * 100);
    this.report.updatedAt = new Date().toISOString();

    return updatedSection;
  }

  async getSection(chapterId: number, sectionId: string): Promise<Section | null> {
    if (!this.report) {
      return null;
    }

    const chapter = this.report.chapters.find((c) => c.id === chapterId);
    if (!chapter) {
      return null;
    }

    const section = chapter.sections.find((s) => s.id === sectionId);
    return section || null;
  }
}

export const storage = new MemStorage();
