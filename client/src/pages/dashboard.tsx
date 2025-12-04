import { useReport } from "@/lib/report-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { NRC_CHAPTERS, SectionStatus } from "@shared/schema";
import { 
  FileText, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  ArrowRight,
  Building2,
  Atom,
  Shield,
  BarChart3,
  BookOpen
} from "lucide-react";
import { Link } from "wouter";

const chapterIcons: Record<number, typeof FileText> = {
  1: FileText,
  2: Building2,
  3: Shield,
  4: Atom,
  5: Atom,
  6: Shield,
  7: BarChart3,
  8: BarChart3,
  9: Building2,
  10: Building2,
  11: AlertCircle,
  12: Shield,
  13: BookOpen,
  14: CheckCircle2,
  15: AlertCircle,
  16: FileText,
  17: CheckCircle2,
  18: BookOpen,
  19: BarChart3,
};

export default function Dashboard() {
  const { report, isLoading, getChapterProgress, getOverallProgress, setActiveChapter } = useReport();

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (!report) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
        <div className="max-w-2xl text-center space-y-6">
          <div className="mx-auto w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
            <Atom className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-3xl font-bold">Welcome to NRC SAR Builder</h1>
          <p className="text-muted-foreground text-lg">
            Create comprehensive Safety Analysis Reports for nuclear reactor licensing applications.
            Get started by creating your first report.
          </p>
          <Link href="/new-report">
            <Button size="lg" data-testid="button-create-first-report" asChild>
              <span>
                Create Your First Report
                <ArrowRight className="ml-2 h-4 w-4" />
              </span>
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const overallProgress = getOverallProgress();
  const totalSections = report.chapters.reduce((acc, ch) => acc + ch.sections.length, 0);
  const completedSections = report.chapters.reduce(
    (acc, ch) => acc + ch.sections.filter(s => s.status === SectionStatus.COMPLETED).length,
    0
  );
  const inProgressSections = report.chapters.reduce(
    (acc, ch) => acc + ch.sections.filter(s => s.status === SectionStatus.IN_PROGRESS).length,
    0
  );
  const chaptersCompleted = report.chapters.filter(
    ch => ch.sections.length > 0 && ch.sections.every(s => s.status === SectionStatus.COMPLETED)
  ).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold" data-testid="text-report-title">{report.title}</h1>
        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span><strong>Facility:</strong> {report.facilityName}</span>
          <span><strong>Applicant:</strong> {report.applicantName}</span>
          <Badge variant="secondary">{report.reactorType}</Badge>
          {report.thermalPower && <span><strong>Thermal Power:</strong> {report.thermalPower} MWt</span>}
          {report.docketNumber && <span><strong>Docket:</strong> {report.docketNumber}</span>}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Progress</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-overall-progress">{overallProgress}%</div>
            <Progress value={overallProgress} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Chapters Completed</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-chapters-completed">
              {chaptersCompleted} / {report.chapters.length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">of 19 total chapters</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sections Completed</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-sections-completed">
              {completedSections} / {totalSections}
            </div>
            <p className="text-xs text-muted-foreground mt-1">{inProgressSections} in progress</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Last Updated</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-last-updated">
              {new Date(report.updatedAt).toLocaleDateString()}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {new Date(report.updatedAt).toLocaleTimeString()}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Chapters</h2>
          <div className="flex gap-2">
            <Link href="/editor" asChild>
              <Button variant="outline" size="sm" data-testid="button-open-editor">
                Open Editor
              </Button>
            </Link>
            <Link href="/export" asChild>
              <Button size="sm" data-testid="button-export-report">
                Export Report
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {report.chapters.map((chapter) => {
            const progress = getChapterProgress(chapter.id);
            const Icon = chapterIcons[chapter.id] || FileText;
            const isComplete = progress === 100;
            const hasProgress = progress > 0;

            return (
              <Card 
                key={chapter.id} 
                className="hover-elevate cursor-pointer transition-all"
                data-testid={`card-chapter-${chapter.id}`}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-md ${isComplete ? 'bg-green-100 dark:bg-green-900/30' : hasProgress ? 'bg-primary/10' : 'bg-muted'}`}>
                        <Icon className={`h-4 w-4 ${isComplete ? 'text-green-600 dark:text-green-400' : hasProgress ? 'text-primary' : 'text-muted-foreground'}`} />
                      </div>
                      <div>
                        <CardTitle className="text-base">Chapter {chapter.id}</CardTitle>
                        <CardDescription className="text-xs mt-0.5">{chapter.shortTitle}</CardDescription>
                      </div>
                    </div>
                    <Badge 
                      variant={isComplete ? "default" : hasProgress ? "secondary" : "outline"}
                      className="text-xs"
                    >
                      {progress}%
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="pb-2">
                  <p className="text-xs text-muted-foreground line-clamp-2">{chapter.title}</p>
                  <Progress value={progress} className="mt-3 h-1.5" />
                </CardContent>
                <CardFooter className="pt-2">
                  <Link href="/editor" className="w-full" onClick={() => setActiveChapter(chapter.id)}>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="w-full justify-between"
                      data-testid={`button-chapter-${chapter.id}-continue`}
                    >
                      <span>{hasProgress ? "Continue" : "Start"}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-5 w-96" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <Skeleton className="h-4 w-24" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16" />
              <Skeleton className="h-2 w-full mt-2" />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-4">
        <Skeleton className="h-6 w-32" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <Skeleton className="h-5 w-full" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-2 w-full mt-3" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
