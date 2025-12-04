import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ReportProvider } from "@/lib/report-context";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Atom, FileText, BookOpen, Download, Home } from "lucide-react";
import { Link, useLocation } from "wouter";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import NewReport from "@/pages/new-report";
import Editor from "@/pages/editor";
import References from "@/pages/references";
import Export from "@/pages/export";
import Preview from "@/pages/preview";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/new-report" component={NewReport} />
      <Route path="/editor" component={Editor} />
      <Route path="/references" component={References} />
      <Route path="/export" component={Export} />
      <Route path="/preview" component={Preview} />
      <Route component={NotFound} />
    </Switch>
  );
}

function Header() {
  const [location] = useLocation();
  const isEditorPage = location === "/editor";

  if (isEditorPage) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity" data-testid="link-home">
          <div className="w-10 h-10 rounded-md bg-primary flex items-center justify-center">
            <Atom className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">NRC SAR Builder</h1>
            <p className="text-xs text-muted-foreground">Safety Analysis Report Tool</p>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          <NavLink href="/" icon={Home} label="Dashboard" />
          <NavLink href="/editor" icon={FileText} label="Editor" />
          <NavLink href="/references" icon={BookOpen} label="References" />
          <NavLink href="/export" icon={Download} label="Export" />
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

function NavLink({ href, icon: Icon, label }: { href: string; icon: typeof Home; label: string }) {
  const [location] = useLocation();
  const isActive = location === href;

  return (
    <Link href={href}>
      <Button
        variant={isActive ? "secondary" : "ghost"}
        size="sm"
        className="gap-2"
        data-testid={`nav-${label.toLowerCase()}`}
      >
        <Icon className="h-4 w-4" />
        {label}
      </Button>
    </Link>
  );
}

function MainLayout() {
  const [location] = useLocation();
  const isEditorPage = location === "/editor";
  const isPreviewPage = location === "/preview";

  if (isEditorPage) {
    return (
      <div className="min-h-screen bg-background">
        <Router />
      </div>
    );
  }

  if (isPreviewPage) {
    return (
      <div className="min-h-screen bg-background">
        <Router />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="max-w-7xl mx-auto px-4 py-6">
        <Router />
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ReportProvider>
          <MainLayout />
          <Toaster />
        </ReportProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
