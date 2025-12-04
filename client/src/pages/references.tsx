import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { REFERENCE_LIBRARY, type Reference } from "@shared/schema";
import { 
  Search, 
  ExternalLink, 
  BookOpen, 
  FileText, 
  Scale, 
  ClipboardList,
  ArrowLeft,
  Library
} from "lucide-react";
import { Link } from "wouter";

const categoryIcons: Record<string, typeof BookOpen> = {
  NUREG: BookOpen,
  "10CFR": Scale,
  "Reg Guide": FileText,
  SRP: ClipboardList,
  Other: Library,
};

const categoryDescriptions: Record<string, string> = {
  NUREG: "NRC technical and administrative publications",
  "10CFR": "Code of Federal Regulations - Nuclear regulatory requirements",
  "Reg Guide": "Regulatory Guides providing acceptable methods for meeting regulations",
  SRP: "Standard Review Plan sections from NUREG-0800",
  Other: "Other relevant regulatory documents",
};

export default function References() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const categories = ["all", ...new Set(REFERENCE_LIBRARY.map(r => r.category))];

  const filteredReferences = REFERENCE_LIBRARY.filter((ref) => {
    const matchesSearch = 
      ref.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ref.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ref.citation.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = activeCategory === "all" || ref.category === activeCategory;
    
    return matchesSearch && matchesCategory;
  });

  const groupedReferences = filteredReferences.reduce((acc, ref) => {
    if (!acc[ref.category]) {
      acc[ref.category] = [];
    }
    acc[ref.category].push(ref);
    return acc;
  }, {} as Record<string, Reference[]>);

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/" asChild>
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">Reference Library</h1>
            <p className="text-muted-foreground">
              NRC regulatory documents, NUREG guides, and standard review plans
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search references by title, description, or citation..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-references"
          />
        </div>
      </div>

      <Tabs value={activeCategory} onValueChange={setActiveCategory} className="w-full">
        <TabsList className="w-full justify-start overflow-auto">
          {categories.map((category) => {
            const Icon = category === "all" ? Library : (categoryIcons[category] || Library);
            const count = category === "all" 
              ? REFERENCE_LIBRARY.length 
              : REFERENCE_LIBRARY.filter(r => r.category === category).length;
            
            return (
              <TabsTrigger 
                key={category} 
                value={category}
                className="flex items-center gap-2"
                data-testid={`tab-category-${category}`}
              >
                <Icon className="h-4 w-4" />
                <span className="capitalize">{category === "all" ? "All" : category}</span>
                <Badge variant="secondary" className="ml-1 text-xs">
                  {count}
                </Badge>
              </TabsTrigger>
            );
          })}
        </TabsList>

        <TabsContent value={activeCategory} className="mt-6">
          {activeCategory !== "all" && categoryDescriptions[activeCategory] && (
            <Card className="mb-6">
              <CardContent className="pt-4">
                <p className="text-sm text-muted-foreground">
                  {categoryDescriptions[activeCategory]}
                </p>
              </CardContent>
            </Card>
          )}

          {filteredReferences.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Library className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No References Found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search or category filter
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {activeCategory === "all" ? (
                Object.entries(groupedReferences).map(([category, refs]) => {
                  const Icon = categoryIcons[category] || Library;
                  
                  return (
                    <div key={category} className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Icon className="h-5 w-5 text-primary" />
                        <h2 className="text-lg font-semibold">{category}</h2>
                        <Badge variant="outline">{refs.length}</Badge>
                      </div>
                      <div className="grid gap-3">
                        {refs.map((ref) => (
                          <ReferenceCard key={ref.id} reference={ref} />
                        ))}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="grid gap-3">
                  {filteredReferences.map((ref) => (
                    <ReferenceCard key={ref.id} reference={ref} />
                  ))}
                </div>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ReferenceCard({ reference }: { reference: Reference }) {
  const Icon = categoryIcons[reference.category] || Library;

  return (
    <Card className="hover-elevate" data-testid={`card-reference-${reference.id}`}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <div className="p-2 rounded-md bg-primary/10 shrink-0">
              <Icon className="h-4 w-4 text-primary" />
            </div>
            <div className="min-w-0">
              <CardTitle className="text-base">{reference.title}</CardTitle>
              <CardDescription className="text-xs mt-1">
                {reference.citation}
              </CardDescription>
            </div>
          </div>
          {reference.url && (
            <a 
              href={reference.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="shrink-0"
            >
              <Button variant="ghost" size="icon" data-testid={`button-open-reference-${reference.id}`}>
                <ExternalLink className="h-4 w-4" />
              </Button>
            </a>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">{reference.description}</p>
      </CardContent>
    </Card>
  );
}
