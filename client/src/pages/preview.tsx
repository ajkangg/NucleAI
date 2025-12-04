import { useReport } from "@/lib/report-context";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionStatus } from "@shared/schema";
import { ArrowLeft, Download, Printer, FileText } from "lucide-react";
import { Link } from "wouter";

export default function Preview() {
  const { report, isLoading } = useReport();

  if (isLoading) {
    return <PreviewSkeleton />;
  }

  if (!report) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">No Report Found</h2>
            <p className="text-muted-foreground mb-4">
              Create a report first to preview.
            </p>
            <Link href="/new-report" asChild>
              <Button data-testid="button-create-report">Create Report</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="sticky top-0 z-10 bg-background border-b print:hidden">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/export" asChild>
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-lg font-semibold">Report Preview</h1>
              <p className="text-xs text-muted-foreground">
                Preview how your report will look when exported
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handlePrint} data-testid="button-print">
              <Printer className="mr-2 h-4 w-4" />
              Print
            </Button>
            <Link href="/export" asChild>
              <Button size="sm" data-testid="button-export">
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto py-8 px-4">
        <Card className="shadow-lg print:shadow-none">
          <CardContent className="p-12 print:p-0">
            <div className="text-center mb-16 print:mb-12">
              <p className="text-sm text-muted-foreground uppercase tracking-widest mb-4">
                United States Nuclear Regulatory Commission
              </p>
              <h1 className="text-3xl font-bold mb-6" data-testid="text-report-title-preview">
                {report.title}
              </h1>
              <div className="space-y-2 text-muted-foreground">
                <p className="text-lg">{report.facilityName}</p>
                <p>{report.applicantName}</p>
                {report.docketNumber && (
                  <p>Docket Number: {report.docketNumber}</p>
                )}
                <div className="flex justify-center gap-4 mt-4">
                  <Badge variant="outline">{report.reactorType}</Badge>
                  {report.thermalPower && (
                    <Badge variant="outline">{report.thermalPower} MWt</Badge>
                  )}
                </div>
              </div>
            </div>

            <Separator className="my-8" />

            <div className="mb-12">
              <h2 className="text-xl font-bold mb-6">Table of Contents</h2>
              <div className="space-y-2">
                {report.chapters.map((chapter) => (
                  <div key={chapter.id} className="flex items-baseline gap-2">
                    <span className="font-medium">Chapter {chapter.id}</span>
                    <span className="flex-1 border-b border-dotted border-muted-foreground/30" />
                    <span className="text-sm">{chapter.title}</span>
                  </div>
                ))}
              </div>
            </div>

            <Separator className="my-8 print:break-after-page" />

            {report.chapters.map((chapter) => (
              <div key={chapter.id} className="mb-12 print:break-before-page">
                <div className="mb-8">
                  <h2 className="text-2xl font-bold mb-2">
                    Chapter {chapter.id}: {chapter.title}
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    {chapter.sections.length} sections
                  </p>
                </div>

                <div className="space-y-8">
                  {chapter.sections.map((section) => (
                    <div key={section.id} className="space-y-2">
                      <h3 className="text-lg font-semibold">{section.title}</h3>
                      {section.content ? (
                        <div className="prose prose-sm dark:prose-invert max-w-none">
                          <p className="whitespace-pre-wrap text-sm leading-relaxed">
                            {section.content}
                          </p>
                        </div>
                      ) : (
                        <p className="text-muted-foreground italic text-sm">
                          [Content not yet provided]
                        </p>
                      )}
                      {section.regulatoryBasis && (
                        <p className="text-xs text-muted-foreground mt-2">
                          Regulatory Basis: {section.regulatoryBasis}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <Separator className="my-8" />

            <div className="text-center text-sm text-muted-foreground">
              <p>Document generated on {new Date().toLocaleDateString()}</p>
              <p className="mt-1">
                Created with NRC Safety Analysis Report Builder
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <style>{`
        @media print {
          body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
          .print\\:hidden { display: none !important; }
          .print\\:shadow-none { box-shadow: none !important; }
          .print\\:p-0 { padding: 0 !important; }
          .print\\:mb-12 { margin-bottom: 3rem !important; }
          .print\\:break-before-page { break-before: page; }
          .print\\:break-after-page { break-after: page; }
        }
      `}</style>
    </div>
  );
}

function PreviewSkeleton() {
  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <Card>
        <CardContent className="p-12 space-y-8">
          <div className="text-center space-y-4">
            <Skeleton className="h-4 w-48 mx-auto" />
            <Skeleton className="h-10 w-96 mx-auto" />
            <Skeleton className="h-6 w-64 mx-auto" />
          </div>
          <Separator />
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-6 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
