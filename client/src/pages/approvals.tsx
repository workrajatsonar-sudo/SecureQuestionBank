import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { ApprovalRequest } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Check, X, Clock } from "lucide-react";

export default function ApprovalsPage() {
  const { toast } = useToast();
  const { isLoading: authLoading, isAuthenticated, user } = useAuth();
  const [selectedRequest, setSelectedRequest] = useState<ApprovalRequest | null>(null);
  const [adminNotes, setAdminNotes] = useState("");

  const isAdmin = user?.role === "admin";

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || !isAdmin)) {
      toast({
        title: "Unauthorized",
        description: "Admin access required. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, authLoading, isAdmin, toast]);

  const { data: allRequests = [] } = useQuery<ApprovalRequest[]>({
    queryKey: ["/api/approval-requests"],
    enabled: isAuthenticated && isAdmin,
  });

  const pendingRequests = allRequests.filter((r) => r.status === "pending");
  const approvedRequests = allRequests.filter((r) => r.status === "approved");
  const rejectedRequests = allRequests.filter((r) => r.status === "rejected");

  const approveMutation = useMutation({
    mutationFn: async (requestId: string) => {
      return await apiRequest(`/api/approval-requests/${requestId}`, "PATCH", {
        status: "approved",
        adminNotes,
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Request approved successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/approval-requests"] });
      setSelectedRequest(null);
      setAdminNotes("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to approve request",
        variant: "destructive",
      });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async (requestId: string) => {
      return await apiRequest(`/api/approval-requests/${requestId}`, "PATCH", {
        status: "rejected",
        adminNotes,
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Request rejected successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/approval-requests"] });
      setSelectedRequest(null);
      setAdminNotes("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to reject request",
        variant: "destructive",
      });
    },
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case "approved":
        return <Badge variant="default"><Check className="w-3 h-3 mr-1" />Approved</Badge>;
      case "rejected":
        return <Badge variant="destructive"><X className="w-3 h-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const RequestCard = ({ request }: { request: ApprovalRequest }) => (
    <Card
      className="cursor-pointer hover:shadow-md transition-shadow"
      onClick={() => setSelectedRequest(request)}
      data-testid={`card-approval-request-${request.id}`}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div>
            <p className="font-semibold text-sm">{request.paperTitle}</p>
            <p className="text-xs text-muted-foreground">
              {request.paperSubject} • {request.paperClass}
            </p>
          </div>
          {getStatusBadge(request.status)}
        </div>
        <p className="text-xs text-muted-foreground">
          Question Types: {request.questionTypes.split(",").join(", ")}
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          Difficulty: <span className="capitalize font-medium">{request.difficulty}</span>
        </p>
        <p className="text-xs text-muted-foreground mt-2">
          Requested: {request.requestedAt ? new Date(request.requestedAt).toLocaleDateString() : "N/A"}
        </p>
      </CardContent>
    </Card>
  );

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Paper Upload Approvals</h1>
        <p className="text-muted-foreground">Review and approve user-generated question papers for database upload</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{pendingRequests.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Approved</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-green-600">{approvedRequests.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Rejected</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-red-600">{rejectedRequests.length}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2">
          <Tabs defaultValue="pending" className="w-full">
            <TabsList>
              <TabsTrigger value="pending">Pending ({pendingRequests.length})</TabsTrigger>
              <TabsTrigger value="approved">Approved ({approvedRequests.length})</TabsTrigger>
              <TabsTrigger value="rejected">Rejected ({rejectedRequests.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="pending" className="space-y-3 mt-4">
              {pendingRequests.length === 0 ? (
                <p className="text-sm text-muted-foreground">No pending requests</p>
              ) : (
                pendingRequests.map((request) => <RequestCard key={request.id} request={request} />)
              )}
            </TabsContent>

            <TabsContent value="approved" className="space-y-3 mt-4">
              {approvedRequests.length === 0 ? (
                <p className="text-sm text-muted-foreground">No approved requests</p>
              ) : (
                approvedRequests.map((request) => <RequestCard key={request.id} request={request} />)
              )}
            </TabsContent>

            <TabsContent value="rejected" className="space-y-3 mt-4">
              {rejectedRequests.length === 0 ? (
                <p className="text-sm text-muted-foreground">No rejected requests</p>
              ) : (
                rejectedRequests.map((request) => <RequestCard key={request.id} request={request} />)
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Detail panel */}
        <div>
          {selectedRequest ? (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Request Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">TITLE</p>
                  <p className="text-sm font-semibold">{selectedRequest.paperTitle}</p>
                </div>

                <div>
                  <p className="text-xs font-medium text-muted-foreground">SUBJECT</p>
                  <p className="text-sm">{selectedRequest.paperSubject}</p>
                </div>

                <div>
                  <p className="text-xs font-medium text-muted-foreground">CLASS</p>
                  <p className="text-sm">{selectedRequest.paperClass}</p>
                </div>

                <div>
                  <p className="text-xs font-medium text-muted-foreground">QUESTION TYPES</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedRequest.questionTypes.split(",").map((type) => (
                      <Badge key={type} variant="outline" className="text-xs">
                        {type}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-muted-foreground">DIFFICULTY LEVEL</p>
                  <Badge className="mt-1 capitalize">{selectedRequest.difficulty}</Badge>
                </div>

                <div>
                  <p className="text-xs font-medium text-muted-foreground">CONTENT PREVIEW</p>
                  <div className="bg-muted p-2 rounded text-xs max-h-24 overflow-y-auto mt-1">
                    <p className="whitespace-pre-wrap">{selectedRequest.paperContent.substring(0, 200)}...</p>
                  </div>
                </div>

                {selectedRequest.status !== "pending" && (
                  <>
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">ADMIN NOTES</p>
                      <p className="text-sm">{selectedRequest.adminNotes || "No notes"}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">REVIEWED AT</p>
                      <p className="text-sm">{selectedRequest.reviewedAt ? new Date(selectedRequest.reviewedAt).toLocaleString() : "Not reviewed"}</p>
                    </div>
                  </>
                )}

                {selectedRequest.status === "pending" && (
                  <div className="space-y-3 border-t pt-4">
                    <div>
                      <label className="text-xs font-medium">Admin Notes (Optional)</label>
                      <Textarea
                        placeholder="Add any feedback or notes..."
                        value={adminNotes}
                        onChange={(e) => setAdminNotes(e.target.value)}
                        className="mt-1 min-h-20"
                        data-testid="textarea-admin-notes"
                      />
                    </div>

                    <div className="flex gap-2">
                      <Button
                        onClick={() => approveMutation.mutate(selectedRequest.id)}
                        disabled={approveMutation.isPending}
                        className="flex-1"
                        data-testid="button-approve-request"
                      >
                        <Check className="w-4 h-4 mr-2" />
                        Approve
                      </Button>
                      <Button
                        onClick={() => rejectMutation.mutate(selectedRequest.id)}
                        disabled={rejectMutation.isPending}
                        variant="destructive"
                        className="flex-1"
                        data-testid="button-reject-request"
                      >
                        <X className="w-4 h-4 mr-2" />
                        Reject
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-6 text-center text-sm text-muted-foreground">
                Select a request to view details
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
