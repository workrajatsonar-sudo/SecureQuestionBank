import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { QuestionPaper, Class, Subject, Medium, Chapter } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Download, Eye, Grid3x3, List, FileText, Trash2 } from "lucide-react";

interface QuestionPaperWithDetails extends QuestionPaper {
  class: Class | null;
  subject: Subject | null;
  medium: Medium | null;
  chapter: Chapter | null;
}

export default function Questions() {
  const { toast } = useToast();
  const { isLoading: authLoading, isAuthenticated, user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClass, setSelectedClass] = useState<string>("all");
  const [selectedSubject, setSelectedSubject] = useState<string>("all");
  const [selectedMedium, setSelectedMedium] = useState<string>("all");
  const [selectedChapter, setSelectedChapter] = useState<string>("all");
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("newest");
  const [previewPaper, setPreviewPaper] = useState<QuestionPaperWithDetails | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: papers, isLoading: papersLoading } = useQuery<QuestionPaperWithDetails[]>({
    queryKey: ["/api/questions", { search: searchQuery, classId: selectedClass, subjectId: selectedSubject, mediumId: selectedMedium, chapterId: selectedChapter, year: selectedYear, type: selectedType, sortBy }],
    enabled: isAuthenticated,
  });

  const { data: classes } = useQuery<Class[]>({
    queryKey: ["/api/categories/classes"],
    enabled: isAuthenticated,
  });

  const { data: subjects } = useQuery<Subject[]>({
    queryKey: ["/api/categories/subjects"],
    enabled: isAuthenticated,
  });

  const { data: mediums } = useQuery<Medium[]>({
    queryKey: ["/api/categories/mediums"],
    enabled: isAuthenticated,
  });

  const { data: chapters } = useQuery<Chapter[]>({
    queryKey: ["/api/categories/chapters"],
    enabled: isAuthenticated,
  });

  const downloadMutation = useMutation({
    mutationFn: async (paperId: string) => {
      const response = await fetch(`/api/questions/${paperId}/download`);
      if (!response.ok) throw new Error("Download failed");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = previewPaper?.fileName || "question-paper.pdf";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    },
    onSuccess: () => {
      toast({
        title: "Download started",
        description: "Your file is being downloaded",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
      setPreviewPaper(null);
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Download failed",
        description: "Could not download the file. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (paperId: string) => {
      const response = await apiRequest("DELETE", `/api/questions/${paperId}`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Deleted",
        description: "Question paper deleted successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
      setPreviewPaper(null);
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Delete failed",
        description: "Could not delete the question paper. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (authLoading) {
    return (
      <div className="p-6 lg:p-8">
        <Skeleton className="h-10 w-64 mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      </div>
    );
  }

  const filteredPapers = papers || [];

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2" data-testid="text-page-title">Question Bank</h1>
          <p className="text-muted-foreground">Browse and download question papers</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={viewMode === "grid" ? "default" : "outline"}
            size="icon"
            onClick={() => setViewMode("grid")}
            data-testid="button-view-grid"
          >
            <Grid3x3 className="w-4 h-4" />
          </Button>
          <Button
            variant={viewMode === "list" ? "default" : "outline"}
            size="icon"
            onClick={() => setViewMode("list")}
            data-testid="button-view-list"
          >
            <List className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by title, description, or filename..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            data-testid="input-search"
          />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2">
          <Select value={selectedClass} onValueChange={setSelectedClass}>
            <SelectTrigger className="w-full" data-testid="select-class">
              <SelectValue placeholder="Class" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              {classes?.map((cls) => (
                <SelectItem key={cls.id} value={cls.id}>{cls.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedSubject} onValueChange={setSelectedSubject}>
            <SelectTrigger className="w-full" data-testid="select-subject">
              <SelectValue placeholder="Subject" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              {subjects?.map((subject) => (
                <SelectItem key={subject.id} value={subject.id}>{subject.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedMedium} onValueChange={setSelectedMedium}>
            <SelectTrigger className="w-full" data-testid="select-medium">
              <SelectValue placeholder="Medium" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              {mediums?.map((medium) => (
                <SelectItem key={medium.id} value={medium.id}>{medium.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedChapter} onValueChange={setSelectedChapter}>
            <SelectTrigger className="w-full" data-testid="select-chapter">
              <SelectValue placeholder="Chapter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              {chapters?.map((ch) => (
                <SelectItem key={ch.id} value={ch.id}>{ch.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedYear} onValueChange={setSelectedYear}>
            <SelectTrigger className="w-full" data-testid="select-year">
              <SelectValue placeholder="Year" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - i).map((year) => (
                <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedType} onValueChange={setSelectedType}>
            <SelectTrigger className="w-full" data-testid="select-type">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="Practice">Practice</SelectItem>
              <SelectItem value="Final">Final</SelectItem>
              <SelectItem value="Mid-term">Mid-term</SelectItem>
              <SelectItem value="Quiz">Quiz</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-full" data-testid="select-sort">
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="oldest">Oldest</SelectItem>
              <SelectItem value="downloads">Most Downloaded</SelectItem>
              <SelectItem value="title">A-Z</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {papersLoading ? (
        <div className={viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" : "space-y-4"}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className={viewMode === "grid" ? "h-64" : "h-24"} />
          ))}
        </div>
      ) : filteredPapers.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No question papers found</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Try adjusting your filters or upload new papers
            </p>
            <Button onClick={() => window.location.href = "/upload"} data-testid="button-upload-empty">
              Upload Question Paper
            </Button>
          </CardContent>
        </Card>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPapers.map((paper) => (
            <Card key={paper.id} className="hover-elevate" data-testid={`card-question-${paper.id}`}>
              <CardContent className="p-6">
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <FileText className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold line-clamp-2 mb-2">{paper.title}</h3>
                    <div className="flex flex-wrap gap-1">
                      {paper.class && <Badge variant="secondary">{paper.class.name}</Badge>}
                      {paper.subject && <Badge variant="secondary">{paper.subject.name}</Badge>}
                      {paper.medium && <Badge variant="secondary">{paper.medium.name}</Badge>}
                    </div>
                  </div>
                </div>
                {paper.chapter && (
                  <p className="text-sm text-muted-foreground mb-3">
                    Chapter: {paper.chapter.name}
                  </p>
                )}
                {paper.year && (
                  <p className="text-sm text-muted-foreground mb-3">
                    Year: {paper.year}
                  </p>
                )}
                <div className="flex items-center justify-between pt-3 border-t">
                  <p className="text-xs text-muted-foreground">
                    {paper.downloadCount} downloads
                  </p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setPreviewPaper(paper)}
                      data-testid={`button-preview-${paper.id}`}
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => downloadMutation.mutate(paper.id)}
                      data-testid={`button-download-${paper.id}`}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                    {isAdmin && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => deleteMutation.mutate(paper.id)}
                        disabled={deleteMutation.isPending}
                        data-testid={`button-delete-${paper.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPapers.map((paper) => (
            <Card key={paper.id} className="hover-elevate" data-testid={`row-question-${paper.id}`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <FileText className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold mb-1">{paper.title}</h3>
                    <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                      {paper.class && <span>{paper.class.name}</span>}
                      {paper.subject && <span>• {paper.subject.name}</span>}
                      {paper.medium && <span>• {paper.medium.name}</span>}
                      {paper.chapter && <span>• {paper.chapter.name}</span>}
                      {paper.year && <span>• {paper.year}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <p className="text-sm text-muted-foreground">
                      {paper.downloadCount} downloads
                    </p>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setPreviewPaper(paper)}
                      data-testid={`button-preview-list-${paper.id}`}
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => downloadMutation.mutate(paper.id)}
                      data-testid={`button-download-list-${paper.id}`}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                    {isAdmin && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => deleteMutation.mutate(paper.id)}
                        disabled={deleteMutation.isPending}
                        data-testid={`button-delete-list-${paper.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!previewPaper} onOpenChange={() => setPreviewPaper(null)}>
        <DialogContent className="max-w-2xl" data-testid="dialog-preview">
          <DialogHeader>
            <DialogTitle>{previewPaper?.title}</DialogTitle>
            <DialogDescription>
              Preview and download question paper
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {previewPaper?.description && (
              <div>
                <p className="text-sm font-medium mb-1">Description</p>
                <p className="text-sm text-muted-foreground">{previewPaper.description}</p>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              {previewPaper?.class && (
                <div>
                  <p className="text-sm font-medium mb-1">Class</p>
                  <p className="text-sm text-muted-foreground">{previewPaper.class.name}</p>
                </div>
              )}
              {previewPaper?.subject && (
                <div>
                  <p className="text-sm font-medium mb-1">Subject</p>
                  <p className="text-sm text-muted-foreground">{previewPaper.subject.name}</p>
                </div>
              )}
              {previewPaper?.medium && (
                <div>
                  <p className="text-sm font-medium mb-1">Medium</p>
                  <p className="text-sm text-muted-foreground">{previewPaper.medium.name}</p>
                </div>
              )}
              {previewPaper?.chapter && (
                <div>
                  <p className="text-sm font-medium mb-1">Chapter</p>
                  <p className="text-sm text-muted-foreground">{previewPaper.chapter.name}</p>
                </div>
              )}
              {previewPaper?.year && (
                <div>
                  <p className="text-sm font-medium mb-1">Year</p>
                  <p className="text-sm text-muted-foreground">{previewPaper.year}</p>
                </div>
              )}
              {previewPaper?.type && (
                <div>
                  <p className="text-sm font-medium mb-1">Type</p>
                  <p className="text-sm text-muted-foreground">{previewPaper.type}</p>
                </div>
              )}
            </div>
            <div>
              <p className="text-sm font-medium mb-1">File Information</p>
              <p className="text-sm text-muted-foreground">
                {previewPaper?.fileName} • {previewPaper && (previewPaper.fileSize / 1024).toFixed(2)} KB
              </p>
            </div>
          </div>
          <DialogFooter className="flex gap-2 justify-between">
            <div>
              {isAdmin && (
                <Button
                  variant="destructive"
                  onClick={() => previewPaper && deleteMutation.mutate(previewPaper.id)}
                  disabled={deleteMutation.isPending}
                  data-testid="button-confirm-delete"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  {deleteMutation.isPending ? "Deleting..." : "Delete"}
                </Button>
              )}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setPreviewPaper(null)} data-testid="button-cancel-preview">
                Cancel
              </Button>
              <Button
                onClick={() => previewPaper && downloadMutation.mutate(previewPaper.id)}
                disabled={downloadMutation.isPending}
                data-testid="button-confirm-download"
              >
                <Download className="w-4 h-4 mr-2" />
                {downloadMutation.isPending ? "Downloading..." : "Download"}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
