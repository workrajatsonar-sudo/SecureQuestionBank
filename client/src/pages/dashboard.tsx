import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Download, Users, FolderOpen, FileText, MessageSquare, Sparkles, BarChart3 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import QPGPT from "./qpgpt";
import Generator from "./generator";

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
    <div className="h-full flex flex-col bg-gradient-to-br from-background to-muted/20">
      {/* Tab Navigation */}
      <div className="border-b bg-card">
        <div className="px-6 lg:px-8 pt-4">
          <Tabs defaultValue="qpgpt" className="w-full">
            <TabsList className="grid w-full max-w-md grid-cols-3 mb-4" data-testid="tabs-dashboard">
              <TabsTrigger value="qpgpt" className="flex items-center gap-2" data-testid="tab-qpgpt">
                <MessageSquare className="w-4 h-4" />
                <span className="hidden sm:inline">QPGPT</span>
              </TabsTrigger>
              <TabsTrigger value="generator" className="flex items-center gap-2" data-testid="tab-generator">
                <Sparkles className="w-4 h-4" />
                <span className="hidden sm:inline">Generator</span>
              </TabsTrigger>
              <TabsTrigger value="dashboard" className="flex items-center gap-2" data-testid="tab-dashboard">
                <BarChart3 className="w-4 h-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </TabsTrigger>
            </TabsList>

            {/* QPGPT Tab */}
            <TabsContent value="qpgpt" className="m-0">
              <div className="flex-1 overflow-auto">
                <QPGPT />
              </div>
            </TabsContent>

            {/* Generator Tab */}
            <TabsContent value="generator" className="m-0">
              <div className="flex-1 overflow-auto">
                <Generator />
              </div>
            </TabsContent>

            {/* Dashboard Stats Tab */}
            <TabsContent value="dashboard" className="m-0 p-6 lg:p-8 space-y-8">
              <div>
                <h1 className="text-3xl font-bold mb-2" data-testid="text-page-title">
                  Welcome back, {user?.firstName || "User"}!
                </h1>
                <p className="text-muted-foreground">
                  Here's an overview of your question bank system
                </p>
              </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-sm text-muted-foreground mb-1">Total Questions</p>
                {statsLoading ? (
                  <Skeleton className="h-8 w-20" />
                ) : (
                  <p className="text-3xl font-bold" data-testid="text-total-questions">
                    {stats?.totalQuestions || 0}
                  </p>
                )}
              </div>
              <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-sm text-muted-foreground mb-1">Total Downloads</p>
                {statsLoading ? (
                  <Skeleton className="h-8 w-20" />
                ) : (
                  <p className="text-3xl font-bold" data-testid="text-total-downloads">
                    {stats?.totalDownloads || 0}
                  </p>
                )}
              </div>
              <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center">
                <Download className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-sm text-muted-foreground mb-1">Total Users</p>
                {statsLoading ? (
                  <Skeleton className="h-8 w-20" />
                ) : (
                  <p className="text-3xl font-bold" data-testid="text-total-users">
                    {stats?.totalUsers || 0}
                  </p>
                )}
              </div>
              <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-sm text-muted-foreground mb-1">Categories</p>
                {statsLoading ? (
                  <Skeleton className="h-8 w-20" />
                ) : (
                  <p className="text-3xl font-bold" data-testid="text-total-categories">
                    {stats?.totalCategories || 0}
                  </p>
                )}
              </div>
              <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center">
                <FolderOpen className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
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

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <a
                href="/upload"
                className="flex items-center gap-3 p-4 rounded-md border hover-elevate active-elevate-2"
                data-testid="link-quick-upload"
              >
                <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium">Upload Question Paper</p>
                  <p className="text-xs text-muted-foreground">Add new papers to the bank</p>
                </div>
              </a>
              <a
                href="/questions"
                className="flex items-center gap-3 p-4 rounded-md border hover-elevate active-elevate-2"
                data-testid="link-quick-browse"
              >
                <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
                  <FolderOpen className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium">Browse Question Bank</p>
                  <p className="text-xs text-muted-foreground">Search and download papers</p>
                </div>
              </a>
              {user?.role === "admin" && (
                <a
                  href="/categories"
                  className="flex items-center gap-3 p-4 rounded-md border hover-elevate active-elevate-2"
                  data-testid="link-quick-categories"
                >
                  <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
                    <FolderOpen className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Manage Categories</p>
                    <p className="text-xs text-muted-foreground">Add or edit categories</p>
                  </div>
                </a>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
