import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Download, Users, FolderOpen, FileText } from "lucide-react";

interface Stats {
  totalQuestions: number;
  totalDownloads: number;
  totalUsers: number;
  totalCategories: number;
}

interface RecentActivity {
  id: string;
  type: string;
  title: string;
  fileName: string;
  message: string;
  timestamp: string;
  paperId?: string;
}

export default function Dashboard() {
  const { toast } = useToast();
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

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

  const { data: stats, isLoading: statsLoading } = useQuery<Stats>({
    queryKey: ["/api/stats"],
    enabled: isAuthenticated,
  });

  const { data: recentActivity, isLoading: activityLoading } = useQuery<RecentActivity[]>({
    queryKey: ["/api/activity/recent"],
    enabled: isAuthenticated,
  });

  const downloadMutation = useMutation({
    mutationFn: async (paperId: string) => {
      setDownloadingId(paperId);
      const response = await fetch(`/api/questions/${paperId}/download`, {
        method: "GET",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response.ok) throw new Error("Download failed");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const fileName = recentActivity?.find(a => a.paperId === paperId)?.fileName || "question-paper.pdf";
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      setDownloadingId(null);
    },
    onSuccess: () => {
      toast({
        title: "Download started",
        description: "Your file is being downloaded",
      });
    },
    onError: (error) => {
      setDownloadingId(null);
      toast({
        title: "Download failed",
        description: "Could not download the file. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (authLoading) {
    return (
      <div className="p-6 lg:p-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-10 space-y-10 bg-gradient-to-br from-background via-muted/5 to-background min-h-screen">
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="h-1 w-16 bg-gradient-to-r from-primary to-accent rounded-full" />
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent" data-testid="text-page-title">
            Welcome back, {user?.firstName || "User"}!
          </h1>
        </div>
        <p className="text-lg text-muted-foreground ml-0">
          Here's an overview of your question bank system
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border border-primary/20 hover-elevate transition-smooth overflow-hidden bg-gradient-to-br from-card to-card/95 shadow-sm">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/8 via-transparent to-transparent pointer-events-none" />
          <CardContent className="p-6 relative">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 opacity-80">Total Questions</p>
                {statsLoading ? (
                  <Skeleton className="h-10 w-24" />
                ) : (
                  <p className="text-5xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent" data-testid="text-total-questions">
                    {stats?.totalQuestions || 0}
                  </p>
                )}
              </div>
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/25 to-primary/10 flex items-center justify-center flex-shrink-0 shadow-md">
                <BookOpen className="w-8 h-8 text-primary/80" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-accent/20 hover-elevate transition-smooth overflow-hidden bg-gradient-to-br from-card to-card/95 shadow-sm">
          <div className="absolute inset-0 bg-gradient-to-br from-accent/8 via-transparent to-transparent pointer-events-none" />
          <CardContent className="p-6 relative">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 opacity-80">Total Downloads</p>
                {statsLoading ? (
                  <Skeleton className="h-10 w-24" />
                ) : (
                  <p className="text-5xl font-bold bg-gradient-to-r from-accent to-accent/70 bg-clip-text text-transparent" data-testid="text-total-downloads">
                    {stats?.totalDownloads || 0}
                  </p>
                )}
              </div>
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent/25 to-accent/10 flex items-center justify-center flex-shrink-0 shadow-md">
                <Download className="w-8 h-8 text-accent/80" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-purple-200 dark:border-purple-800 hover-elevate transition-smooth overflow-hidden bg-gradient-to-br from-card to-card/95 shadow-sm">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/8 via-transparent to-transparent pointer-events-none" />
          <CardContent className="p-6 relative">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 opacity-80">Total Users</p>
                {statsLoading ? (
                  <Skeleton className="h-10 w-24" />
                ) : (
                  <p className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-purple-500 bg-clip-text text-transparent" data-testid="text-total-users">
                    {stats?.totalUsers || 0}
                  </p>
                )}
              </div>
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500/25 to-purple-500/10 flex items-center justify-center flex-shrink-0 shadow-md">
                <Users className="w-8 h-8 text-purple-600/80" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-emerald-200 dark:border-emerald-800 hover-elevate transition-smooth overflow-hidden bg-gradient-to-br from-card to-card/95 shadow-sm">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/8 via-transparent to-transparent pointer-events-none" />
          <CardContent className="p-6 relative">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 opacity-80">Categories</p>
                {statsLoading ? (
                  <Skeleton className="h-10 w-24" />
                ) : (
                  <p className="text-5xl font-bold bg-gradient-to-r from-emerald-600 to-emerald-500 bg-clip-text text-transparent" data-testid="text-total-categories">
                    {stats?.totalCategories || 0}
                  </p>
                )}
              </div>
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500/25 to-emerald-500/10 flex items-center justify-center flex-shrink-0 shadow-md">
                <FolderOpen className="w-8 h-8 text-emerald-600/80" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border border-border/40 hover-elevate transition-smooth bg-gradient-to-br from-card to-card/95">
          <CardHeader className="pb-5 border-b border-border/40">
            <CardTitle className="text-xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {activityLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : recentActivity && recentActivity.length > 0 ? (
              <div className="space-y-3">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-center gap-3 p-3 rounded-md bg-muted/50 hover-elevate" data-testid={`activity-${activity.id}`}>
                    <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <FileText className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate" title={activity.title}>{activity.title}</p>
                      <p className="text-xs text-muted-foreground">{activity.message}</p>
                    </div>
                    {activity.paperId && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => downloadMutation.mutate(activity.paperId!)}
                        disabled={downloadMutation.isPending || downloadingId === activity.paperId}
                        data-testid={`button-download-activity-${activity.paperId}`}
                        className="flex-shrink-0"
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-sm text-muted-foreground">No recent activity</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border border-border/40 hover-elevate transition-smooth bg-gradient-to-br from-card to-card/95">
          <CardHeader className="pb-5 border-b border-border/40">
            <CardTitle className="text-xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <a
                href="/upload"
                className="flex items-center gap-4 p-4 rounded-lg border border-border/50 bg-gradient-to-br from-card to-muted/20 hover-elevate active-elevate-2 transition-smooth group"
                data-testid="link-quick-upload"
              >
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center flex-shrink-0 group-hover:from-primary/25 group-hover:to-primary/10 transition-smooth">
                  <BookOpen className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">Upload Question Paper</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Add new papers to the bank</p>
                </div>
              </a>
              <a
                href="/questions"
                className="flex items-center gap-4 p-4 rounded-lg border border-border/50 bg-gradient-to-br from-card to-muted/20 hover-elevate active-elevate-2 transition-smooth group"
                data-testid="link-quick-browse"
              >
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-accent/20 to-accent/5 flex items-center justify-center flex-shrink-0 group-hover:from-accent/25 group-hover:to-accent/10 transition-smooth">
                  <FolderOpen className="w-6 h-6 text-accent" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">Browse Question Bank</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Search and download papers</p>
                </div>
              </a>
              {user?.role === "admin" && (
                <a
                  href="/categories"
                  className="flex items-center gap-4 p-4 rounded-lg border border-border/50 bg-gradient-to-br from-card to-muted/20 hover-elevate active-elevate-2 transition-smooth group"
                  data-testid="link-quick-categories"
                >
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary/15 to-primary/5 flex items-center justify-center flex-shrink-0 group-hover:from-primary/20 group-hover:to-primary/10 transition-smooth">
                    <FolderOpen className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">Manage Categories</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Add or edit categories</p>
                  </div>
                </a>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
