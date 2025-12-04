import { useState } from "react";
import { useReport } from "@/lib/report-context";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { SectionStatus } from "@shared/schema";
import {
  FileText,
  Download,
  FileType,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Eye,
  FileDown
} from "lucide-react";
import { Link } from "wouter";

export default function Export() {
  const { report, getOverallProgress } = useReport();
  const [exportFormat, setExportFormat] = useState<"pdf" | "docx">("pdf");
  const [includeTableOfContents, setIncludeTableOfContents] = useState(true);
  const [includeAppendices, setIncludeAppendices] = useState(true);
  const [selectedChapters, setSelectedChapters] = useState<number[]>(
    report?.chapters.map(c => c.id) || []
  );
  const { toast } = useToast();

  const exportMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/export", {
        format: exportFormat,
        includeTableOfContents,
        includeAppendices,
        chapters: selectedChapters,
      });
      return response;
    },
    onSuccess: async (response) => {
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${report?.title || "safety-analysis-report"}.${exportFormat}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Export successful",
        description: `Your report has been exported as ${exportFormat.toUpperCase()}.`,
      });
    },
    onError: () => {
      toast({
        title: "Export failed",
        description: "Failed to export the report. Please try again.",
        variant: "destructive",
      });
    },
  });

  const toggleChapter = (chapterId: number) => {
    setSelectedChapters((prev) =>
      prev.includes(chapterId)
        ? prev.filter((id) => id !== chapterId)
        : [...prev, chapterId]
    );
  };

  const selectAllChapters = () => {
    setSelectedChapters(report?.chapters.map((c) => c.id) || []);
  };

  const deselectAllChapters = () => {
    setSelectedChapters([]);
  };

  if (!report) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">No Report Found</h2>
            <p className="text-muted-foreground mb-4">
              Create a report first to export.
            </p>
            <Link href="/new-report" asChild>
              <Button data-testid="button-create-report">Create Report</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const overallProgress = getOverallProgress();
  const totalSections = report.chapters.reduce((acc, ch) => acc + ch.sections.length, 0);
  const completedSections = report.chapters.reduce(
    (acc, ch) => acc + ch.sections.filter((s) => s.status === SectionStatus.COMPLETED).length,
    0
  );
  const inProgressSections = report.chapters.reduce(
    (acc, ch) => acc + ch.sections.filter((s) => s.status === SectionStatus.IN_PROGRESS).length,
    0
  );

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/" asChild>
          <Button variant="ghost" size="icon" data-testid="button-back">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Export Report</h1>
          <p className="text-muted-foreground">
            Generate your safety analysis report document
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileType className="h-5 w-5" />
                Export Format
              </CardTitle>
              <CardDescription>
                Choose the format for your exported document
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup
                value={exportFormat}
                onValueChange={(value) => setExportFormat(value as "pdf" | "docx")}
                className="grid grid-cols-2 gap-4"
              >
                <div className="relative">
                  <RadioGroupItem
                    value="pdf"
                    id="pdf"
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor="pdf"
                    className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-card p-4 hover-elevate cursor-pointer peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                    data-testid="radio-format-pdf"
                  >
                    <FileText className="h-8 w-8 mb-2 text-red-500" />
                    <span className="font-medium">PDF Document</span>
                    <span className="text-xs text-muted-foreground text-center mt-1">
                      Best for printing and sharing
                    </span>
                  </Label>
                </div>
                <div className="relative">
                  <RadioGroupItem
                    value="docx"
                    id="docx"
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor="docx"
                    className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-card p-4 hover-elevate cursor-pointer peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                    data-testid="radio-format-docx"
                  >
                    <FileText className="h-8 w-8 mb-2 text-blue-500" />
                    <span className="font-medium">Word Document</span>
                    <span className="text-xs text-muted-foreground text-center mt-1">
                      Best for editing and collaboration
                    </span>
                  </Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Export Options</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="toc"
                  checked={includeTableOfContents}
                  onCheckedChange={(checked) =>
                    setIncludeTableOfContents(checked as boolean)
                  }
                  data-testid="checkbox-include-toc"
                />
                <Label htmlFor="toc" className="cursor-pointer">
                  Include Table of Contents
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="appendices"
                  checked={includeAppendices}
                  onCheckedChange={(checked) =>
                    setIncludeAppendices(checked as boolean)
                  }
                  data-testid="checkbox-include-appendices"
                />
                <Label htmlFor="appendices" className="cursor-pointer">
                  Include Appendices
                </Label>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Chapters to Include</CardTitle>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={selectAllChapters}
                    data-testid="button-select-all"
                  >
                    Select All
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={deselectAllChapters}
                    data-testid="button-deselect-all"
                  >
                    Deselect All
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-64">
                <div className="space-y-2">
                  {report.chapters.map((chapter) => {
                    const completedCount = chapter.sections.filter(
                      (s) => s.status === SectionStatus.COMPLETED
                    ).length;
                    const isComplete = completedCount === chapter.sections.length;
                    const hasProgress = completedCount > 0;

                    return (
                      <div
                        key={chapter.id}
                        className="flex items-center space-x-3 p-2 rounded-md hover:bg-muted/50"
                      >
                        <Checkbox
                          id={`chapter-${chapter.id}`}
                          checked={selectedChapters.includes(chapter.id)}
                          onCheckedChange={() => toggleChapter(chapter.id)}
                          data-testid={`checkbox-chapter-${chapter.id}`}
                        />
                        <Label
                          htmlFor={`chapter-${chapter.id}`}
                          className="flex-1 cursor-pointer flex items-center justify-between"
                        >
                          <span className="text-sm">
                            {chapter.id}. {chapter.shortTitle}
                          </span>
                          <div className="flex items-center gap-2">
                            {isComplete ? (
                              <CheckCircle2 className="h-4 w-4 text-green-500" />
                            ) : hasProgress ? (
                              <Clock className="h-4 w-4 text-yellow-500" />
                            ) : (
                              <AlertCircle className="h-4 w-4 text-muted-foreground" />
                            )}
                            <span className="text-xs text-muted-foreground">
                              {completedCount}/{chapter.sections.length}
                            </span>
                          </div>
                        </Label>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Report Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium mb-2" data-testid="text-report-title-export">
                  {report.title}
                </p>
                <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                  <span>{report.facilityName}</span>
                  <Badge variant="outline" className="text-xs">
                    {report.reactorType}
                  </Badge>
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Overall Progress</span>
                  <span className="font-medium">{overallProgress}%</span>
                </div>
                <Progress value={overallProgress} className="h-2" />

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3 text-green-500" />
                    <span>{completedSections} completed</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3 text-yellow-500" />
                    <span>{inProgressSections} in progress</span>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="text-sm">
                <p className="text-muted-foreground mb-1">Selected for export:</p>
                <p className="font-medium">
                  {selectedChapters.length} of {report.chapters.length} chapters
                </p>
              </div>
            </CardContent>
            <CardFooter className="flex-col gap-2">
              <Button
                className="w-full"
                onClick={() => exportMutation.mutate()}
                disabled={
                  exportMutation.isPending || selectedChapters.length === 0
                }
                data-testid="button-export"
              >
                {exportMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Download className="mr-2 h-4 w-4" />
                    Export {exportFormat.toUpperCase()}
                  </>
                )}
              </Button>
              <Link href="/preview" className="w-full" asChild>
                <Button variant="outline" className="w-full" data-testid="button-preview">
                  <Eye className="mr-2 h-4 w-4" />
                  Preview Report
                </Button>
              </Link>
            </CardFooter>
          </Card>

          {overallProgress < 100 && (
            <Card className="border-yellow-500/50 bg-yellow-500/5">
              <CardContent className="pt-4">
                <div className="flex gap-3">
                  <AlertCircle className="h-5 w-5 text-yellow-500 shrink-0" />
                  <div className="text-sm">
                    <p className="font-medium text-yellow-600 dark:text-yellow-400">
                      Report Incomplete
                    </p>
                    <p className="text-muted-foreground mt-1">
                      Your report is {overallProgress}% complete. You can still
                      export it, but some sections may be empty.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
