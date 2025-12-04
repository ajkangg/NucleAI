import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { Report, Chapter, Section, UpdateSection } from "@shared/schema";
import { NRC_CHAPTERS, getDefaultSectionsForChapter, SectionStatus } from "@shared/schema";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface ReportContextType {
  report: Report | null;
  isLoading: boolean;
  activeChapterId: number | null;
  activeSectionId: string | null;
  setActiveChapter: (chapterId: number) => void;
  setActiveSection: (sectionId: string) => void;
  updateSection: (chapterId: number, sectionId: string, update: UpdateSection) => Promise<void>;
  createReport: (data: { title: string; facilityName: string; applicantName: string; reactorType: string; thermalPower?: number; docketNumber?: string }) => Promise<void>;
  getChapterProgress: (chapterId: number) => number;
  getOverallProgress: () => number;
}

const ReportContext = createContext<ReportContextType | null>(null);

export function ReportProvider({ children }: { children: ReactNode }) {
  const [activeChapterId, setActiveChapterId] = useState<number | null>(1);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);

  const { data: report, isLoading } = useQuery<Report>({
    queryKey: ["/api/report"],
  });

  const createReportMutation = useMutation({
    mutationFn: async (data: { title: string; facilityName: string; applicantName: string; reactorType: string; thermalPower?: number; docketNumber?: string }) => {
      return apiRequest("POST", "/api/report", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/report"] });
    },
  });

  const updateSectionMutation = useMutation({
    mutationFn: async ({ chapterId, sectionId, update }: { chapterId: number; sectionId: string; update: UpdateSection }) => {
      return apiRequest("PATCH", `/api/report/chapters/${chapterId}/sections/${sectionId}`, update);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/report"] });
    },
  });

  const setActiveChapter = useCallback((chapterId: number) => {
    setActiveChapterId(chapterId);
    const chapter = report?.chapters.find(c => c.id === chapterId);
    if (chapter && chapter.sections.length > 0) {
      setActiveSectionId(chapter.sections[0].id);
    }
  }, [report]);

  const setActiveSection = useCallback((sectionId: string) => {
    setActiveSectionId(sectionId);
  }, []);

  const updateSection = useCallback(async (chapterId: number, sectionId: string, update: UpdateSection) => {
    await updateSectionMutation.mutateAsync({ chapterId, sectionId, update });
  }, [updateSectionMutation]);

  const createReport = useCallback(async (data: { title: string; facilityName: string; applicantName: string; reactorType: string; thermalPower?: number; docketNumber?: string }) => {
    await createReportMutation.mutateAsync(data);
  }, [createReportMutation]);

  const getChapterProgress = useCallback((chapterId: number): number => {
    if (!report) return 0;
    const chapter = report.chapters.find(c => c.id === chapterId);
    if (!chapter || chapter.sections.length === 0) return 0;
    const completed = chapter.sections.filter(s => s.status === SectionStatus.COMPLETED).length;
    return Math.round((completed / chapter.sections.length) * 100);
  }, [report]);

  const getOverallProgress = useCallback((): number => {
    if (!report || report.chapters.length === 0) return 0;
    const totalSections = report.chapters.reduce((acc, ch) => acc + ch.sections.length, 0);
    const completedSections = report.chapters.reduce(
      (acc, ch) => acc + ch.sections.filter(s => s.status === SectionStatus.COMPLETED).length,
      0
    );
    if (totalSections === 0) return 0;
    return Math.round((completedSections / totalSections) * 100);
  }, [report]);

  return (
    <ReportContext.Provider
      value={{
        report,
        isLoading,
        activeChapterId,
        activeSectionId,
        setActiveChapter,
        setActiveSection,
        updateSection,
        createReport,
        getChapterProgress,
        getOverallProgress,
      }}
    >
      {children}
    </ReportContext.Provider>
  );
}

export function useReport() {
  const context = useContext(ReportContext);
  if (!context) {
    throw new Error("useReport must be used within a ReportProvider");
  }
  return context;
}
