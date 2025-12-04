import { useState, useEffect } from "react";
import { useReport } from "@/lib/report-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useToast } from "@/hooks/use-toast";
import { SectionStatus } from "@shared/schema";
import type { Section, Chapter } from "@shared/schema";
import { 
  ChevronRight, 
  ChevronDown, 
  Save, 
  Sparkles, 
  BookOpen, 
  CheckCircle2,
  Clock,
  AlertCircle,
  CircleDot,
  FileText,
  ExternalLink,
  Loader2,
  ArrowLeft
} from "lucide-react";
import { Link } from "wouter";

const statusConfig = {
  [SectionStatus.NOT_STARTED]: { label: "Not Started", icon: CircleDot, color: "text-muted-foreground" },
  [SectionStatus.IN_PROGRESS]: { label: "In Progress", icon: Clock, color: "text-yellow-600 dark:text-yellow-400" },
  [SectionStatus.COMPLETED]: { label: "Completed", icon: CheckCircle2, color: "text-green-600 dark:text-green-400" },
  [SectionStatus.NEEDS_REVIEW]: { label: "Needs Review", icon: AlertCircle, color: "text-orange-600 dark:text-orange-400" },
};

export default function Editor() {
  const { report, isLoading, activeChapterId, activeSectionId, setActiveChapter, setActiveSection, updateSection, getChapterProgress } = useReport();
  const [content, setContent] = useState("");
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [expandedChapters, setExpandedChapters] = useState<number[]>([1]);
  const { toast } = useToast();

  const activeChapter = report?.chapters.find(c => c.id === activeChapterId);
  const activeSection = activeChapter?.sections.find(s => s.id === activeSectionId);

  useEffect(() => {
    if (activeSection) {
      setContent(activeSection.content || "");
      setHasChanges(false);
    }
  }, [activeSection]);

  useEffect(() => {
    if (activeChapterId && !expandedChapters.includes(activeChapterId)) {
      setExpandedChapters(prev => [...prev, activeChapterId]);
    }
  }, [activeChapterId]);

  const handleContentChange = (value: string) => {
    setContent(value);
    setHasChanges(true);
  };

  const handleSave = async () => {
    if (!activeChapterId || !activeSectionId) return;
    
    setIsSaving(true);
    try {
      const newStatus = content.trim().length > 0 
        ? (activeSection?.status === SectionStatus.NOT_STARTED ? SectionStatus.IN_PROGRESS : activeSection?.status)
        : SectionStatus.NOT_STARTED;
      
      await updateSection(activeChapterId, activeSectionId, { 
        content, 
        status: newStatus 
      });
      setHasChanges(false);
      toast({
        title: "Saved",
        description: "Your changes have been saved.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save changes. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleMarkComplete = async () => {
    if (!activeChapterId || !activeSectionId) return;
    
    try {
      await updateSection(activeChapterId, activeSectionId, { 
        content,
        status: SectionStatus.COMPLETED 
      });
      setHasChanges(false);
      toast({
        title: "Section completed",
        description: "This section has been marked as complete.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update status.",
        variant: "destructive",
      });
    }
  };

  const handleGenerateContent = async () => {
    if (!activeChapterId || !activeSectionId || !aiPrompt.trim()) return;

    setIsGenerating(true);
    try {
      const response = await apiRequest("POST", "/api/ai/generate", {
        chapterId: activeChapterId,
        sectionId: activeSectionId,
        prompt: aiPrompt,
        context: content,
      });
      
      const data = await response.json();
      if (data.content) {
        const newContent = content ? `${content}\n\n${data.content}` : data.content;
        setContent(newContent);
        setHasChanges(true);
        setAiPrompt("");
        toast({
          title: "Content generated",
          description: "AI-generated content has been added to your section.",
        });
      }
    } catch (error) {
      toast({
        title: "Generation failed",
        description: "Failed to generate content. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleChapter = (chapterId: number) => {
    setExpandedChapters(prev => 
      prev.includes(chapterId) 
        ? prev.filter(id => id !== chapterId)
        : [...prev, chapterId]
    );
  };

  if (isLoading) {
    return <EditorSkeleton />;
  }

  if (!report) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">No Report Found</h2>
            <p className="text-muted-foreground mb-4">
              Create a report first to start editing.
            </p>
            <Link href="/new-report" asChild>
              <Button data-testid="button-create-report">Create Report</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      <aside className="w-72 border-r bg-sidebar flex flex-col">
        <div className="p-4 border-b">
          <Link href="/" asChild>
            <Button variant="ghost" size="sm" className="mb-2" data-testid="button-back-to-dashboard">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Dashboard
            </Button>
          </Link>
          <h2 className="font-semibold text-lg" data-testid="text-report-title-sidebar">{report.title}</h2>
          <p className="text-xs text-muted-foreground">{report.facilityName}</p>
        </div>
        
        <ScrollArea className="flex-1">
          <div className="p-2">
            {report.chapters.map((chapter) => {
              const isExpanded = expandedChapters.includes(chapter.id);
              const isActive = chapter.id === activeChapterId;
              const progress = getChapterProgress(chapter.id);
              
              return (
                <Collapsible
                  key={chapter.id}
                  open={isExpanded}
                  onOpenChange={() => toggleChapter(chapter.id)}
                >
                  <CollapsibleTrigger asChild>
                    <Button
                      variant="ghost"
                      className={`w-full justify-start gap-2 mb-1 ${isActive ? 'bg-sidebar-accent' : ''}`}
                      data-testid={`button-chapter-${chapter.id}`}
                    >
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4 shrink-0" />
                      ) : (
                        <ChevronRight className="h-4 w-4 shrink-0" />
                      )}
                      <span className="truncate text-left flex-1">
                        {chapter.id}. {chapter.shortTitle}
                      </span>
                      <Badge variant="outline" className="text-xs shrink-0">
                        {progress}%
                      </Badge>
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="pl-6 space-y-1">
                    {chapter.sections.map((section) => {
                      const StatusIcon = statusConfig[section.status as keyof typeof statusConfig]?.icon || CircleDot;
                      const statusColor = statusConfig[section.status as keyof typeof statusConfig]?.color || "text-muted-foreground";
                      const isActiveSection = section.id === activeSectionId && chapter.id === activeChapterId;
                      
                      return (
                        <Button
                          key={section.id}
                          variant="ghost"
                          size="sm"
                          className={`w-full justify-start gap-2 text-xs ${isActiveSection ? 'bg-sidebar-accent' : ''}`}
                          onClick={() => {
                            setActiveChapter(chapter.id);
                            setActiveSection(section.id);
                          }}
                          data-testid={`button-section-${section.id}`}
                        >
                          <StatusIcon className={`h-3 w-3 shrink-0 ${statusColor}`} />
                          <span className="truncate text-left">{section.title}</span>
                        </Button>
                      );
                    })}
                  </CollapsibleContent>
                </Collapsible>
              );
            })}
          </div>
        </ScrollArea>
      </aside>

      <main className="flex-1 flex">
        <div className="flex-1 flex flex-col">
          {activeSection ? (
            <>
              <div className="border-b p-4 flex items-center justify-between gap-4 bg-card">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="outline" className="shrink-0">
                      Chapter {activeChapterId}
                    </Badge>
                    <Badge 
                      variant={activeSection.status === SectionStatus.COMPLETED ? "default" : "secondary"}
                      className="shrink-0"
                    >
                      {statusConfig[activeSection.status as keyof typeof statusConfig]?.label}
                    </Badge>
                  </div>
                  <h1 className="text-xl font-bold truncate" data-testid="text-section-title">
                    {activeSection.title}
                  </h1>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSave}
                    disabled={!hasChanges || isSaving}
                    data-testid="button-save"
                  >
                    {isSaving ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="mr-2 h-4 w-4" />
                    )}
                    Save
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleMarkComplete}
                    disabled={activeSection.status === SectionStatus.COMPLETED}
                    data-testid="button-mark-complete"
                  >
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Mark Complete
                  </Button>
                </div>
              </div>

              <div className="flex-1 p-6 overflow-auto">
                <Textarea
                  value={content}
                  onChange={(e) => handleContentChange(e.target.value)}
                  placeholder="Enter your content for this section..."
                  className="min-h-[400px] resize-none text-base leading-relaxed"
                  data-testid="textarea-content"
                />
              </div>

              <div className="border-t p-4 bg-card">
                <div className="flex gap-2">
                  <Textarea
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="Describe what content you need help generating..."
                    className="resize-none h-20"
                    data-testid="textarea-ai-prompt"
                  />
                  <Button
                    onClick={handleGenerateContent}
                    disabled={!aiPrompt.trim() || isGenerating}
                    className="shrink-0 h-20"
                    data-testid="button-generate"
                  >
                    {isGenerating ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Use AI to help draft content based on regulatory requirements and your inputs
                </p>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <h2 className="text-lg font-medium mb-2">Select a Section</h2>
                <p className="text-muted-foreground text-sm">
                  Choose a section from the sidebar to start editing
                </p>
              </div>
            </div>
          )}
        </div>

        <aside className="w-80 border-l bg-sidebar overflow-hidden flex flex-col">
          <Tabs defaultValue="guidance" className="flex flex-col h-full">
            <TabsList className="grid w-full grid-cols-2 m-2">
              <TabsTrigger value="guidance" data-testid="tab-guidance">Guidance</TabsTrigger>
              <TabsTrigger value="references" data-testid="tab-references">References</TabsTrigger>
            </TabsList>
            
            <TabsContent value="guidance" className="flex-1 overflow-auto m-0 p-4">
              {activeSection ? (
                <div className="space-y-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <BookOpen className="h-4 w-4" />
                        Section Guidance
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">
                        {activeSection.guidance || "No specific guidance available for this section."}
                      </p>
                    </CardContent>
                  </Card>

                  {activeSection.regulatoryBasis && (
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          Regulatory Basis
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm font-medium text-muted-foreground">
                          {activeSection.regulatoryBasis}
                        </p>
                      </CardContent>
                    </Card>
                  )}

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Tips</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <p className="text-xs text-muted-foreground">
                        Use clear, technical language appropriate for NRC review.
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Reference specific regulatory requirements when applicable.
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Include quantitative data and analysis results where required.
                      </p>
                    </CardContent>
                  </Card>
                </div>
              ) : (
                <div className="text-center py-8">
                  <BookOpen className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">
                    Select a section to view guidance
                  </p>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="references" className="flex-1 overflow-auto m-0 p-4">
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground mb-4">
                  Key references for this chapter
                </p>
                <Link href="/references" asChild>
                  <Button variant="outline" size="sm" className="w-full" data-testid="button-view-all-references">
                    View Full Reference Library
                    <ExternalLink className="ml-2 h-3 w-3" />
                  </Button>
                </Link>
              </div>
            </TabsContent>
          </Tabs>
        </aside>
      </main>
    </div>
  );
}

function EditorSkeleton() {
  return (
    <div className="flex h-[calc(100vh-4rem)]">
      <aside className="w-72 border-r p-4">
        <Skeleton className="h-6 w-48 mb-4" />
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-8 w-full" />
          ))}
        </div>
      </aside>
      <main className="flex-1 p-6">
        <Skeleton className="h-8 w-64 mb-4" />
        <Skeleton className="h-[400px] w-full" />
      </main>
      <aside className="w-80 border-l p-4">
        <Skeleton className="h-8 w-full mb-4" />
        <Skeleton className="h-32 w-full" />
      </aside>
    </div>
  );
}
